import { Spinner } from './Spinner'

export function ODangTai({ chieuCao = 'h-48' }: { chieuCao?: string }) {
  return (
    <div className={`flex items-center justify-center text-brand-600 ${chieuCao}`} role="status">
      <Spinner className="size-8" />
      <span className="sr-only">Đang tải…</span>
    </div>
  )
}
