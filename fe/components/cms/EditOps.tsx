import { cx } from '@/lib/format'

/**
 * Nút thêm/xóa trong trình sửa trên giao diện (chỉ render khi `edit`, trang /xem-truoc).
 * Không có xử lý ở đây: EditBridge bắt click theo data-cms-op rồi gửi { type: 'cms:op', path, value: { op, index, kind } } về CMS.
 * `path` là đường dẫn MẢNG trong dữ liệu CMS (vd. "sections.0.blocks.1.items"), `index` là vị trí chèn/xóa,
 * `kind` là loại phần tử mới (CMS có mẫu cho từng loại).
 */
export type CmsOp = { op: 'insert' | 'remove'; path: string; index: number; kind: string; label: string }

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
