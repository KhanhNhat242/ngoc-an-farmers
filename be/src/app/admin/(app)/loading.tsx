/**
 * Khung chờ khi chuyển giữa các mục quản trị: hiện ngay khi bấm menu (được prefetch sẵn),
 * nội dung thật thay vào khi tải xong. Sidebar (layout) giữ nguyên, vẫn bấm được.
 */
export default function AdminLoading() {
  const bar = 'rounded-lg bg-line/70 motion-safe:animate-pulse'
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Đang tải…</span>
      <div className="mb-6 flex flex-col gap-3" aria-hidden="true">
        <div className={`h-9 w-64 max-w-full ${bar}`} />
        <div className={`h-4 w-96 max-w-full ${bar}`} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card flex h-32 flex-col justify-end gap-2 p-4 sm:p-5">
            <div className={`h-8 w-14 ${bar}`} />
            <div className={`h-4 w-3/4 ${bar}`} />
          </div>
        ))}
      </div>
      <div className="card mt-6 divide-y divide-line" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4 sm:px-6">
            <div className={`size-10 shrink-0 ${bar}`} />
            <div className="flex-1 space-y-2">
              <div className={`h-4 w-1/2 ${bar}`} />
              <div className={`h-3 w-1/3 ${bar}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
