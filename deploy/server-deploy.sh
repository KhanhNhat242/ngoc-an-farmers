#!/usr/bin/env bash
# Deploy NGAY TRÊN hosting cPanel (CloudLinux "Setup Node.js App"): kéo code từ GitHub, build, chạy. Hướng dẫn: docs/DEPLOY_CPANEL.md mục 8.
#
#   bash ~/ngoc-an-src/deploy/server-deploy.sh setup        tạo 2 app Node (CMS, web) + file biến môi trường mẫu (làm 1 lần)
#   bash ~/ngoc-an-src/deploy/server-deploy.sh deploy [be|fe|all]   kéo code mới + build + chuyển sang bản mới (mặc định all)
#   bash ~/ngoc-an-src/deploy/server-deploy.sh auto         cron: chỉ deploy khi GitHub có commit mới, chỉ phần có đổi
#
# Bố cục trên hosting:
#   ~/ngoc-an-src/                mã nguồn (git clone; KHÔNG sửa tay – mỗi lần deploy bị đặt lại theo GitHub)
#   ~/apps/cms, ~/apps/web        thư mục ứng dụng: app.cjs → current/ (liên kết tới releases/<giờ build>/, giữ 3 bản gần nhất)
#   ~/.ngocan/cms.env, web.env    biến môi trường chạy thật (bí mật; chỉ nằm trên hosting)
# Dữ liệu vẫn ở MongoDB Atlas, ảnh vẫn ở Cloudinary (khách chốt 14/12) – hosting chỉ chạy code.
set -euo pipefail

SRC="${SRC:-$HOME/ngoc-an-src}"
BRANCH="${BRANCH:-main}"
DOMAIN="${DOMAIN:-ngocanmarket.com}"
CMS_DOMAIN="${CMS_DOMAIN:-cms.$DOMAIN}"
SITE_URL="https://$DOMAIN"
CMS_URL="https://$CMS_DOMAIN"
NODE_MAJOR="${NODE_MAJOR:-22}"
ENV_DIR="$HOME/.ngocan"
LOG="$HOME/logs/ngocan-deploy.log"

log() { echo "[$(date '+%d/%m %H:%M:%S')] $*"; }
die() { echo "✖ $*" >&2; exit 1; }

# app → thư mục ứng dụng, tên miền, file biến môi trường
app_dir() { [ "$1" = be ] && echo "$HOME/apps/cms" || echo "$HOME/apps/web"; }
app_domain() { [ "$1" = be ] && echo "$CMS_DOMAIN" || echo "$DOMAIN"; }
app_env() { [ "$1" = be ] && echo "$ENV_DIR/cms.env" || echo "$ENV_DIR/web.env"; }

# Node của CloudLinux (/opt/alt/alt-nodejsXX) – có sẵn kể cả trước khi tạo app
use_node() {
  local d="/opt/alt/alt-nodejs$NODE_MAJOR/root/usr/bin"
  [ -x "$d/node" ] && export PATH="$d:$PATH"
  command -v node >/dev/null || die "Không thấy Node $NODE_MAJOR (đặt NODE_MAJOR=20 nếu hosting chỉ có bản 20)"
  command -v npm >/dev/null || die "Không thấy npm"
}

# Khóa: không cho 2 lần deploy chạy chồng nhau (cron + chạy tay)
LOCK="$HOME/.ngocan/deploy.lock"
lock() {
  mkdir -p "$ENV_DIR"
  if ! mkdir "$LOCK" 2>/dev/null; then
    # khóa cũ hơn 2 giờ = lần trước bị ngắt giữa chừng
    if [ -n "$(find "$LOCK" -maxdepth 0 -mmin +120 2>/dev/null)" ]; then rm -rf "$LOCK"; mkdir "$LOCK"; else die "Đang có lần deploy khác chạy"; fi
  fi
  trap 'rm -rf "$LOCK"' EXIT
}

pull() {
  [ -d "$SRC/.git" ] || die "Chưa clone mã nguồn vào $SRC"
  git -C "$SRC" fetch --quiet origin "$BRANCH"
  git -C "$SRC" reset --quiet --hard "origin/$BRANCH"
  git -C "$SRC" clean -fdq -e node_modules -e .next
}

write_wrapper() {
  local app=$1 dir; dir=$(app_dir "$app")
  cat > "$dir/app.cjs" <<EOF
// File khởi động cho cPanel "Setup Node.js App" – tạo bởi deploy/server-deploy.sh, đừng sửa tay.
// Nạp biến môi trường từ $(app_env "$app") (biến đặt trong giao diện cPanel được ưu tiên), rồi chạy bản build hiện tại.
const fs = require('node:fs')
const envFile = '$(app_env "$app")'
if (fs.existsSync(envFile)) process.loadEnvFile(envFile)
require('./current/app.cjs')
EOF
}

deploy_app() {
  local app=$1 dir env_file rel stamp
  dir=$(app_dir "$app"); env_file=$(app_env "$app")
  [ -f "$env_file" ] || die "Chưa có $env_file (chạy: setup, rồi điền giá trị)"
  log "▶ $app: cài thư viện"
  (cd "$SRC/$app" && npm ci --no-audit --no-fund --loglevel=error)
  if [ "$app" = be ]; then
    printf 'FE_URL=%s\nCMS_PUBLIC_URL=%s\n' "$SITE_URL" "$SITE_URL" > "$SRC/be/.env.production.local"
  else
    printf 'CMS_URL=%s\nNEXT_PUBLIC_SITE_URL=%s\n' "$CMS_URL" "$SITE_URL" > "$SRC/fe/.env.production.local"
  fi
  log "▶ $app: build (vài phút)"
  # Gói hosting giới hạn ~100 tiến trình + luồng (lỗi "Resource temporarily unavailable (os error 11)") trong khi máy chủ có
  # rất nhiều nhân → giới hạn số luồng của Turbopack (tokio/rayon), libuv và số worker build (next.config: NEXT_LOW_RESOURCES).
  (cd "$SRC" && NEXT_LOW_RESOURCES=1 TOKIO_WORKER_THREADS=2 RAYON_NUM_THREADS=2 UV_THREADPOOL_SIZE=2 \
    NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS="--max-old-space-size=2048" PACK_SKIP_ARCHIVE=1 node deploy/pack-cpanel.mjs "$app")

  stamp=$(date +%Y%m%d-%H%M%S)
  rel="$dir/releases/$stamp"
  mkdir -p "$dir/releases" "$dir/tmp"
  mv "$SRC/$app/.next/standalone" "$rel"
  if [ "$app" = fe ]; then
    # Ảnh giao diện (~200 MB) chép 1 bản dùng chung cho mọi bản build; rsync/cp chỉ thêm file mới
    mkdir -p "$dir/shared/images"
    cp -ru "$SRC/fe/public/images/." "$dir/shared/images/"
    rm -rf "$rel/public/images"
    mkdir -p "$rel/public"
    ln -s "$dir/shared/images" "$rel/public/images"
  fi
  # Thư mục ứng dụng không được có node_modules thật ở gốc (CloudLinux dành tên này cho môi trường ảo) → bản build nằm trong current/
  write_wrapper "$app"
  ln -sfn "releases/$stamp" "$dir/current.tmp"
  mv -T "$dir/current.tmp" "$dir/current"
  touch "$dir/tmp/restart.txt"
  git -C "$SRC" rev-parse HEAD > "$dir/.deployed-sha"
  # Giữ 3 bản gần nhất (quay lại bản cũ: ln -sfn releases/<bản> current && touch tmp/restart.txt)
  ls -1d "$dir"/releases/*/ | sort | head -n -3 | xargs -r rm -rf
  log "✔ $app: đã chạy bản $stamp ($(git -C "$SRC" log -1 --format='%h %s'))"

  local url; url="https://$(app_domain "$app")/"; [ "$app" = be ] && url="${url}admin/dang-nhap"
  sleep 3
  local code; code=$(curl -s -o /dev/null -w '%{http_code}' -m 60 "$url" || true)
  [ "$code" = 200 ] && log "✔ $url → 200" || log "⚠ $url → $code (xem $dir/stderr.log)"
}

cmd_deploy() {
  local target=${1:-all}
  use_node; lock; pull
  case "$target" in
    be) deploy_app be ;;
    fe) deploy_app fe ;;
    all) deploy_app be; deploy_app fe ;;  # CMS trước: web build cần đọc dữ liệu từ CMS
    *) die "deploy be|fe|all" ;;
  esac
}

cmd_auto() {
  mkdir -p "$(dirname "$LOG")"
  exec >> "$LOG" 2>&1
  [ -d "$LOCK" ] && [ -z "$(find "$LOCK" -maxdepth 0 -mmin +120 2>/dev/null)" ] && exit 0
  git -C "$SRC" fetch --quiet origin "$BRANCH" || { log "⚠ git fetch lỗi"; exit 1; }
  local remote be_sha fe_sha be=false fe=false
  remote=$(git -C "$SRC" rev-parse "origin/$BRANCH")
  be_sha=$(cat "$(app_dir be)/.deployed-sha" 2>/dev/null || true)
  fe_sha=$(cat "$(app_dir fe)/.deployed-sha" 2>/dev/null || true)
  changed() { [ -z "$1" ] || ! git -C "$SRC" cat-file -e "$1^{commit}" 2>/dev/null || [ -n "$(git -C "$SRC" diff --name-only "$1" "$remote" -- "$2" deploy)" ]; }
  [ "$be_sha" != "$remote" ] && changed "$be_sha" be && be=true
  [ "$fe_sha" != "$remote" ] && changed "$fe_sha" fe && fe=true
  # Commit mới không đụng phần đó → chỉ ghi nhận sha, không build lại
  [ "$be" = false ] && [ -n "$be_sha" ] && echo "$remote" > "$(app_dir be)/.deployed-sha"
  [ "$fe" = false ] && [ -n "$fe_sha" ] && echo "$remote" > "$(app_dir fe)/.deployed-sha"
  if [ "$be" = true ] && [ "$fe" = true ]; then cmd_deploy all
  elif [ "$be" = true ]; then cmd_deploy be
  elif [ "$fe" = true ]; then cmd_deploy fe
  fi
}

cmd_setup() {
  use_node
  mkdir -p "$ENV_DIR" "$HOME/logs" && chmod 700 "$ENV_DIR"
  if [ ! -f "$ENV_DIR/cms.env" ]; then
    cat > "$ENV_DIR/cms.env" <<EOF
# Biến chạy thật của CMS – điền giá trị (copy từ be/.env trên máy dev). KHÔNG điền DEV_LOGIN_*, QUICK_LOGIN_IN_PRODUCTION.
DATABASE_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_FOLDER=
CMS_API_KEY=
REVALIDATE_SECRET=
ORDER_NOTIFY_EMAIL=
EMAIL_PROVIDER=
EMAIL_FROM=
EMAIL_FROM_NAME=
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
RESEND_API_KEY=
FE_URL=$SITE_URL
CMS_PUBLIC_URL=$SITE_URL
EOF
  fi
  if [ ! -f "$ENV_DIR/web.env" ]; then
    cat > "$ENV_DIR/web.env" <<EOF
# Biến chạy thật của web – CMS_API_KEY và REVALIDATE_SECRET trùng với cms.env
CMS_URL=$CMS_URL
CMS_API_KEY=
REVALIDATE_SECRET=
NEXT_PUBLIC_SITE_URL=$SITE_URL
EOF
  fi
  chmod 600 "$ENV_DIR"/*.env
  for app in be fe; do
    local dir; dir=$(app_dir "$app")
    if [ -f "$dir/app.cjs" ] || [ -d "$dir/releases" ]; then log "App $(app_domain "$app") đã có – bỏ qua"; continue; fi
    log "Tạo app Node $(app_domain "$app") → ${dir#$HOME/}"
    if command -v cloudlinux-selector >/dev/null; then
      cloudlinux-selector create --json --interpreter nodejs --version "$NODE_MAJOR" \
        --app-root "${dir#$HOME/}" --domain "$(app_domain "$app")" --app-uri / \
        --app-mode production --startup-file app.cjs ||
        log "⚠ Không tạo được bằng lệnh – tạo tay trong cPanel → Setup Node.js App (root ${dir#$HOME/}, URL $(app_domain "$app"), startup app.cjs)"
    else
      log "⚠ Không có cloudlinux-selector – tạo tay trong cPanel → Setup Node.js App (root ${dir#$HOME/}, URL $(app_domain "$app"), startup app.cjs)"
    fi
    rm -f "$dir/app.js"
  done
  echo
  echo "Tiếp theo: điền giá trị vào $ENV_DIR/cms.env và $ENV_DIR/web.env (nano), rồi chạy: bash $SRC/deploy/server-deploy.sh deploy"
}

case "${1:-}" in
  setup) cmd_setup ;;
  deploy) shift; cmd_deploy "${1:-all}" ;;
  auto) cmd_auto ;;
  *) sed -n '2,7p' "$0"; exit 1 ;;
esac
