import { cx } from '@/lib/format'

/**
 * Nút thêm/xóa trong trình sửa trên giao diện (chỉ render khi `edit`, trang /xem-truoc).
 * Không có xử lý ở đây: EditBridge bắt click theo data-cms-op rồi gửi { type: 'cms:op', path, value: { op, index, kind } } về CMS.
 * `path` là đường dẫn MẢNG trong dữ liệu CMS (vd. "sections.0.blocks.1.items"), `index` là vị trí chèn/xóa,
 * `kind` là loại phần tử mới (CMS có mẫu cho từng loại).
 */
export type CmsOp = { op: 'insert' | 'remove'; path: string; index: number; kind: string; label: string }

/**
 * Thanh nút của 1 vùng sửa (vd. Mục lục, Nội dung): đặt làm con đầu của phần tử có class `cms-zone`;
 * chỉ hiện ở góc trên bên trái khi rê chuột vào vùng đó và bám theo khi cuộn xuống (ngay dưới header) (CSS trong EditBridge). `hint`: ghi chú phím tắt.
 * `toggle`: nút bật/tắt chế độ sửa chữ của vùng – chữ trong vùng gắn data-cms-lazy="<đường dẫn>" chỉ sửa được sau khi bấm
 * (EditBridge đổi data-cms-lazy → data-cms, thêm class cms-editing cho vùng); bấm lần nữa ("Xong") thì khóa lại.
 */
export function EditToolbar({ label, ops, hint, toggle }: { label: string; ops: CmsOp[]; hint?: string; toggle?: string }) {
  return (
    // cms-zone-pin: dải cao 0 dính khi cuộn (sticky) → thanh nút đi theo màn hình suốt chiều cao vùng
    <div className="cms-zone-pin" contentEditable={false} suppressContentEditableWarning>
    <div className="cms-zone-bar">
      <span className="cms-zone-label">{label}</span>
      {toggle && (
        <span className="cms-ops">
          <button type="button" className="cms-op cms-toggle" data-cms-toggle="">
            <span className="cms-toggle-off">{toggle}</span>
            <span className="cms-toggle-on">✓ Xong</span>
          </button>
        </span>
      )}
      <EditOps ops={ops} />
      {hint && <span className="cms-zone-hint">{hint}</span>}
    </div>
    </div>
  )
}

/**
 * Nút thùng rác xóa 1 dòng / hàng bảng: chỉ hiện khi rê chuột vào dòng đó (CSS `.cms-trash` trong EditBridge).
 * Gửi lệnh như EditOps (data-cms-op="remove"); `label` dùng cho aria-label và chữ gợi ý khi rê chuột.
 */
export function EditTrash({ path, index, kind, label, className }: { path: string; index: number; kind: string; label: string; className?: string }) {
  return (
    <button
      type="button"
      className={cx('cms-trash', className)}
      contentEditable={false}
      suppressContentEditableWarning
      aria-label={label}
      title={label}
      data-cms-op="remove"
      data-cms-path={path}
      data-cms-index={index}
      data-cms-kind={kind}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6m6 5v6m4-6v6" />
      </svg>
    </button>
  )
}

/**
 * Tay nắm kéo thả đổi vị trí dòng / hàng bảng (chỉ hiện khi rê chuột vào dòng). Đặt trong phần tử có
 * data-cms-move="<mảng>" + data-cms-index; EditBridge chỉ cho kéo từ tay nắm để không vướng việc bôi chọn chữ.
 */
export function EditGrip({ className }: { className?: string }) {
  return (
    <span className={cx('cms-grip', className)} draggable contentEditable={false} suppressContentEditableWarning data-cms-grip="" title="Kéo để đổi vị trí" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="9" cy="6" r="1.6" />
        <circle cx="15" cy="6" r="1.6" />
        <circle cx="9" cy="12" r="1.6" />
        <circle cx="15" cy="12" r="1.6" />
        <circle cx="9" cy="18" r="1.6" />
        <circle cx="15" cy="18" r="1.6" />
      </svg>
    </span>
  )
}

/** hover: chỉ hiện khi rê chuột vào dòng/khối chứa nó · ghost: trông như 1 dòng chữ mờ, không phải nút viền */
export function EditOps({ ops, hover, ghost, className }: { ops: CmsOp[]; hover?: boolean; ghost?: boolean; className?: string }) {
  return (
    <span className={cx('cms-ops', hover && 'cms-ops--hover', ghost && 'cms-ops--ghost', className)} contentEditable={false} suppressContentEditableWarning>
      {ops.map((o) => (
        <button
          key={`${o.op}-${o.kind}-${o.index}`}
          type="button"
          className={cx('cms-op', o.op === 'remove' && 'cms-op--danger')}
          data-cms-op={o.op}
          data-cms-path={o.path}
          data-cms-index={o.index}
          data-cms-kind={o.kind}
        >
          {o.label}
        </button>
      ))}
    </span>
  )
}
