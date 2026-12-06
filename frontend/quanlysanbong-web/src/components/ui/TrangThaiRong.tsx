import { Inbox, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function TrangThaiRong({
  icon: Icon = Inbox,
  tieuDe,
  moTa,
  hanhDong,
}: {
  icon?: LucideIcon
  tieuDe: string
  moTa?: string
  hanhDong?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Icon className="size-6" aria-hidden />
      </span>
      <p className="font-semibold text-slate-800">{tieuDe}</p>
      {moTa && <p className="mt-1 max-w-sm text-sm text-slate-600">{moTa}</p>}
      {hanhDong && <div className="mt-4">{hanhDong}</div>}
    </div>
  )
}
