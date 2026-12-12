import Link from "next/link";
import {
  GIFT_PACKAGES,
  GIFT_PACKAGE_SIZE,
  GIFT_PERKS,
  type GiftPackageId,
  type PriceBand,
} from "@/config/giftPackages";
import { GIFT_ADDONS, type GiftAddon } from "@/config/giftAddons";
import { cx, formatPrice, nb } from "@/lib/format";
import { filtersHref, type ProductFilters } from "@/lib/productFilters";
import { IconArrowRight, IconCheck } from "@/components/common/Icons";

/** Nhãn khoảng giá đơn của gói (ngắn để không xuống dòng): "Dưới 500.000 ₫" · "500.000 – dưới 1.200.000 ₫" · "Từ 2.500.000 ₫" */
const bandLabel = ({ from, to }: PriceBand) =>
  to === undefined
    ? `Từ ${formatPrice(from)}`
    : from === 0
      ? `Dưới ${formatPrice(to)}`
      : `${from.toLocaleString("vi-VN")} – dưới ${formatPrice(to)}`;

/** Nhãn mức phí trong khoảng giá của gói: mức đầu "Dưới …", các mức sau "Từ …" */
const feeLabel = (fee: PriceBand, i: number) =>
  i === 0 && fee.to !== undefined
    ? `Đơn dưới ${formatPrice(fee.to)}`
    : `Đơn từ ${formatPrice(fee.from)}`;

/** Nền phần đầu thẻ đậm dần theo hạng gói; VIP nền nâu đất chữ sáng để nổi bật */
const TONE: Record<GiftPackageId, { head: string; dark?: boolean }> = {
  "goi-tieu-chuan": { head: "bg-cream" },
  "goi-pho-thong": { head: "bg-sand-soft" },
  "goi-cao-cap": { head: "bg-sand/55" },
  "goi-vip": { head: "bg-earth text-ivory", dark: true },
};

/** Không tách số khỏi đơn vị (1 cm, 2 cm) khi xuống dòng */
const keepUnits = (s: string) => nb(s.replace(/(\d) (?=(cm|m)\b)/g, "$1 "));

/** Giá gọn của 1 hạng mục nâng cấp: "+35.000 ₫", "+40.000 / 60.000 ₫", "+120.000 ₫/con", "Báo giá sau" */
const addonPrice = (a: GiftAddon) =>
  a.price === null ? (
    "Báo giá sau"
  ) : a.priceLarge ? (
    `+${a.price.toLocaleString("vi-VN")} / ${formatPrice(a.priceLarge)}`
  ) : (
    <>
      +{formatPrice(a.price)}
      {a.perUnit && (
        <span className="text-[0.8125rem] font-normal text-muted">
          /{a.perUnit}
        </span>
      )}
    </>
  );

const CARD =
  "flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-ivory shadow-[var(--shadow-soft)]";
const HEAD = "px-4 pb-4 pt-5 xl:px-5";
const PILL =
  "mt-2 self-start whitespace-nowrap rounded-full bg-ivory px-3 py-1 text-[0.8125rem] font-semibold text-earth-deep ring-1 ring-earth/20";

/** Bảng giá nâng cấp quà tặng (14.14), chỉ xem – khách chọn ở trang chi tiết sản phẩm */
function AddonsCard() {
  return (
    <section aria-labelledby="gift-addons-title" className={CARD}>
      <div className={cx("flex flex-col bg-cream", HEAD)}>
        <h3
          id="gift-addons-title"
          className="font-display text-[1.35rem] font-semibold leading-tight text-earth-deep"
        >
          Nâng cấp quà tặng
        </h3>
        <p className={PILL}>Tùy chọn · tính cho 1 sản phẩm</p>
      </div>
      <ul className="grid flex-1 content-start px-4 py-2 xl:px-5">
        {GIFT_ADDONS.map((a) => (
          <li
            key={a.id}
            title={a.detail}
            className="flex items-baseline justify-between gap-3 border-b border-dashed border-line py-2 text-[0.9375rem] last:border-b-0"
          >
            <span className="min-w-0 text-ink">{a.name}</span>
            <b
              className={cx(
                "shrink-0 whitespace-nowrap tabular-nums",
                a.price === null
                  ? "text-[0.8125rem] font-medium text-muted"
                  : "font-semibold text-earth-deep",
              )}
            >
              {addonPrice(a)}
            </b>
          </li>
        ))}
      </ul>
      <p className="px-4 pb-5 text-[0.8125rem] leading-snug text-muted xl:px-5">
        {nb(
          "Giỏ mây, cói: size dưới 35 cm / từ 35 cm. Chọn nâng cấp ở trang chi tiết sản phẩm.",
        )}
      </p>
    </section>
  );
}

/** Ưu đãi quà tặng (14.15) – chỉ hiển thị, Ngọc An áp dụng khi xác nhận đơn */
function PerksCard() {
  return (
    <section
      aria-labelledby="gift-perks-card-title"
      className={cx(CARD, "md:col-span-2 xl:col-span-1")}
    >
      <div className={cx("flex flex-col bg-sand-soft", HEAD)}>
        <h3
          id="gift-perks-card-title"
          className="font-display text-[1.35rem] font-semibold leading-tight text-earth-deep"
        >
          Ưu đãi quà tặng
        </h3>
        <p className={PILL}>Áp dụng khi xác nhận đơn</p>
      </div>
      <ul className="grid flex-1 content-start gap-4 px-4 pt-4 pb-5 xl:px-5">
        {GIFT_PERKS.map((p) => (
          <li key={p.title}>
            <p className={cx(LABEL, "text-terracotta-deep")}>{p.title}</p>
            <p className="mt-1 flex gap-2 text-[0.9375rem] leading-snug text-ink">
              <IconCheck className="mt-[0.2rem] h-4 w-4 shrink-0 text-terracotta-deep" />
              <span className="[text-wrap:pretty]">{nb(p.text)}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const LABEL = "text-[0.75rem] font-semibold uppercase tracking-[0.12em]";

/**
 * Thẻ 4 gói quà tặng (REQUIREMENTS 14.13) trên trang /san-pham?nhom=qua-tang.
 * Chọn 1 gói (lọc `loai`) → chỉ hiện gói đó. Phí gói chỉ hiển thị, không cộng vào tạm tính.
 * Mỗi thẻ là subgrid 5 hàng (đầu thẻ · quy cách · vật tư · phù hợp · nút) → các phần thẳng hàng giữa các thẻ cùng hàng.
 */
export default function GiftPackages({
  filters: f,
}: {
  filters: ProductFilters;
}) {
  const list = GIFT_PACKAGES.filter((g) => !f.loai || g.id === f.loai);
  if (list.length === 0) return null;
  const multi = list.length > 1;
  return (
    <section aria-labelledby="gift-packages-title" className="mb-6 lg:mb-8">
      <h2
        id="gift-packages-title"
        className="font-display text-[1.375rem] font-semibold text-earth-deep sm:text-[1.6rem]"
      >
        {f.loai ? list[0].name : "Gói quà tặng"}
      </h2>
      <div
        className={cx(
          "mt-4",
          !multi &&
            "grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] xl:gap-5",
        )}
      >
        <ul
          className={cx(
            "grid gap-x-4 xl:gap-x-5",
            multi
              ? "sm:grid-cols-2 xl:grid-cols-4"
              : "grid-rows-[auto_auto_auto_auto_1fr]",
          )}
        >
          {list.map((g) => {
            const active = f.loai === g.id;
            const tone = TONE[g.id];
            return (
              <li
                key={g.id}
                className={cx(
                  "row-span-5 grid grid-rows-subgrid gap-y-0 overflow-hidden rounded-[var(--radius-card)] border bg-ivory shadow-[var(--shadow-soft)]",
                  tone.dark || active ? "border-earth" : "border-line",
                  multi && "mb-4",
                )}
              >
                {/* 1. Đầu thẻ: tên gói, khoảng giá đơn, phí gói (phí luôn nằm sát đáy đầu thẻ) */}
                <div
                  className={cx(
                    "flex flex-col px-4 pb-4 pt-5 xl:px-5",
                    tone.head,
                  )}
                >
                  <h3
                    className={cx(
                      "font-display text-[1.35rem] font-semibold leading-tight",
                      tone.dark ? "text-ivory" : "text-earth-deep",
                    )}
                  >
                    {g.name}
                  </h3>
                  <p className="mt-2 self-start whitespace-nowrap rounded-full bg-ivory px-3 py-1 text-[0.8125rem] font-semibold text-earth-deep ring-1 ring-earth/20">
                    {bandLabel(g)}
                  </p>
                  <div className="mt-auto pt-4">
                    <p
                      className={cx(
                        LABEL,
                        tone.dark ? "text-sand" : "text-earth",
                      )}
                    >
                      Phí gói
                    </p>
                    {g.fees.length === 1 ? (
                      <p className="text-[1.75rem] font-bold leading-tight tabular-nums">
                        {formatPrice(g.fees[0].price)}
                      </p>
                    ) : (
                      <ul className="mt-1 grid gap-1.5">
                        {g.fees.map((fee, i) => (
                          <li
                            key={fee.from}
                            className="flex items-baseline justify-between gap-2"
                          >
                            <span
                              className={cx(
                                "whitespace-nowrap text-[0.8125rem]",
                                tone.dark ? "text-ivory/85" : "text-earth",
                              )}
                            >
                              {feeLabel(fee, i)}
                            </span>
                            <b className="whitespace-nowrap text-[1.2rem] leading-tight tabular-nums">
                              {formatPrice(fee.price)}
                            </b>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* 2. Quy cách */}
                <div className="px-4 pt-4 xl:px-5">
                  <p className={cx(LABEL, "text-terracotta-deep")}>Quy cách</p>
                  <p className="mt-1 text-[0.9375rem] font-medium leading-snug text-ink [text-wrap:pretty]">
                    {keepUnits(g.container)}
                  </p>
                  <p className="mt-0.5 text-[0.875rem] text-muted">
                    {GIFT_PACKAGE_SIZE[0].toUpperCase() +
                      GIFT_PACKAGE_SIZE.slice(1)}
                  </p>
                </div>

                {/* 3. Vật tư & phụ kiện */}
                <div className="px-4 pt-4 xl:px-5">
                  <p className={cx(LABEL, "text-terracotta-deep")}>
                    Vật tư & phụ kiện
                  </p>
                  <ul className="mt-1.5 grid content-start gap-1.5 text-[0.9375rem] leading-snug text-ink">
                    {g.materials.map((m) => (
                      <li key={m} className="flex gap-2">
                        <IconCheck className="mt-[0.2rem] h-4 w-4 shrink-0 text-terracotta-deep" />
                        <span className="[text-wrap:pretty]">
                          {keepUnits(m)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 4. Phù hợp */}
                <div className="px-4 pt-4 xl:px-5">
                  <p className="h-full rounded-xl bg-cream px-3 py-2.5 text-[0.9375rem] leading-snug text-earth-deep [text-wrap:pretty]">
                    <b className="font-semibold">Phù hợp: </b>
                    {nb(g.fits)}
                  </p>
                </div>

                {/* 5. Nút – luôn ở đáy thẻ */}
                <div
                  className={cx(
                    "flex items-end px-4 xl:px-5",
                    active ? "pb-5" : "pb-5 pt-4",
                  )}
                >
                  {!active && (
                    <Link
                      href={filtersHref({ ...f, loai: g.id })}
                      scroll={false}
                      className={cx(
                        "btn w-full",
                        tone.dark ? "btn-earth" : "btn-outline",
                      )}
                      aria-label={`Xem sản phẩm ${g.name}`}
                    >
                      Xem sản phẩm <IconArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {!multi && (
          <>
            <AddonsCard />
            <PerksCard />
          </>
        )}
      </div>
      {f.loai && (
        <Link
          href={filtersHref({ ...f, loai: null })}
          scroll={false}
          className="btn btn-ghost mt-4"
        >
          Xem cả 4 gói
        </Link>
      )}
    </section>
  );
}
