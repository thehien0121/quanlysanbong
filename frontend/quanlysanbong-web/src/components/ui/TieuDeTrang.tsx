import type { ReactNode } from 'react'

export function TieuDeTrang({ tieuDe, moTa, hanhDong }: { tieuDe: string; moTa?: string; hanhDong?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{tieuDe}</h1>
        {moTa && <p className="mt-1 text-sm text-slate-600">{moTa}</p>}
      </div>
      {hanhDong && <div className="flex flex-wrap gap-2">{hanhDong}</div>}
    </div>
  )
}
