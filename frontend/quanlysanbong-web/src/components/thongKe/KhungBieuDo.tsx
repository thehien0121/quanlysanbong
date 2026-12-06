import type { ReactNode } from 'react'
import { ODangTai } from '@/components/ui/ODangTai'

interface Props {
  tieuDe: string
  moTa?: string
  dangTai: boolean
  rong: boolean
  children: ReactNode
}

/** Khung chung cho mỗi biểu đồ: tiêu đề, trạng thái đang tải và trạng thái rỗng. */
export function KhungBieuDo({ tieuDe, moTa, dangTai, rong, children }: Props) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 className="font-semibold text-slate-900">{tieuDe}</h2>
      {moTa && <p className="mb-3 text-sm text-slate-600">{moTa}</p>}
      {dangTai ? (
        <ODangTai chieuCao="h-60" />
      ) : rong ? (
        <p className="flex h-60 items-center justify-center text-sm text-slate-600">Chưa có dữ liệu trong khoảng này</p>
      ) : (
        children
      )}
    </section>
  )
}
