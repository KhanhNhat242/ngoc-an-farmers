#!/usr/bin/env bash
# Chạy trong GitHub Actions (.github/workflows/build-cpanel.yml): nén bản build và đăng lên GitHub Releases, tag cpanel-<app>.
# Hosting (deploy/server-deploy.sh) tải version.txt để biết có bản mới, rồi tải <app>.tar.gz và kiểm tra sha256.
#   bash deploy/publish-release.sh <be|fe> <thư mục bản build>
set -euo pipefail
app=$1 dir=$2 tag="cpanel-$1"
out="$RUNNER_TEMP/$app.tar.gz"
tar -czf "$out" -C "$dir" .
sum=$(sha256sum "$out" | cut -d' ' -f1)
# version.txt: <commit> <sha256 của gói> <giờ build UTC>
printf '%s %s %s\n' "$GITHUB_SHA" "$sum" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$RUNNER_TEMP/version.txt"
if ! gh release view "$tag" >/dev/null 2>&1; then
  gh release create "$tag" --prerelease --latest=false --title "Bản chạy hosting cPanel – $app" \
    --notes "Tự động tạo bởi workflow Build cPanel. Hosting tải bản này qua deploy/server-deploy.sh; đừng sửa tay."
fi
# Gói trước, version.txt sau: hosting chỉ thấy bản mới khi gói đã tải lên xong
gh release upload "$tag" "$out" --clobber
gh release upload "$tag" "$RUNNER_TEMP/version.txt" --clobber
echo "✔ $tag: $(du -h "$out" | cut -f1), commit ${GITHUB_SHA:0:7}"
