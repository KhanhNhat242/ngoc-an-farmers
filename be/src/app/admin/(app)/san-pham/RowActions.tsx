'use client'

import { Button, ButtonLink } from '@/components/ui/Button'
import { useConfirm } from '@/components/ui/Confirm'
import { useSave } from '@/components/ui/useSave'
import { deleteProductInListAction } from './actions'

/** Nút Sửa / Xóa trên mỗi dòng danh sách sản phẩm (Xóa chỉ hiện với người có quyền xóa) */
export function RowActions({ id, name, canDelete }: { id: string; name: string; canDelete: boolean }) {
  const confirm = useConfirm()
  const { save, pending } = useSave()
  return (
    <div className="relative z-10 flex shrink-0 items-center gap-2">
      <ButtonLink href={`/admin/san-pham/${id}`} size="sm" icon="edit" aria-label={`Sửa “${name}”`}>
        <span className="hidden sm:inline">Sửa</span>
      </ButtonLink>
      {canDelete && (
        <Button
          size="sm"
          variant="danger"
          icon="trash"
          loading={pending}
          aria-label={`Xóa “${name}”`}
          onClick={async () => {
            const ok = await confirm({
              title: `Xóa “${name}”?`,
              message: 'Sản phẩm biến mất khỏi web và không khôi phục được. Muốn tạm ẩn thì tắt công tắc hiện trên web.',
              confirmLabel: 'Xóa sản phẩm',
              danger: true,
            })
            if (ok) save(() => deleteProductInListAction(id))
          }}
        >
          <span className="hidden sm:inline">Xóa</span>
        </Button>
      )}
    </div>
  )
}
