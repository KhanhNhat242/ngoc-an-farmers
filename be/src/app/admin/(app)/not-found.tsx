import { ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Layout'

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-md">
      <EmptyState icon="search" title="Không tìm thấy trang hoặc dữ liệu">
        Mục này có thể đã bị xóa hoặc đường dẫn chưa đúng.
        <div className="mt-5">
          <ButtonLink href="/admin" icon="home">Về Tổng quan</ButtonLink>
        </div>
      </EmptyState>
    </div>
  )
}
