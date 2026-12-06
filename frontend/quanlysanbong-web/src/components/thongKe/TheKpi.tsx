import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'

interface Props {
  nhan: string
  giaTri: string
  /** % thay đổi so với kỳ trước; null = không có kỳ trước để so sánh */
  soSanh?: number | null
  phu?: string
}

/** Thẻ KPI: số lớn + (tùy chọn) mũi tên tăng/giảm kèm chữ – không chỉ dựa vào màu. */
export function TheKpi({ nhan, giaTri, soSanh, phu }: Props) {
  const tang = (soSanh ?? 0) > 0
  const giam = (soSanh ?? 0) < 0
  const Icon = tang ? ArrowUpRight : giam ? ArrowDownRight : Minus
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm text-slate-600">{nhan}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">{giaTri}</p>
      {soSanh !== undefined && (
        <p
          className={`mt-1 inline-flex items-center gap-1 text-sm font-semibold tabular-nums ${tang ? 'text-brand-700' : giam ? 'text-red-700' : 'text-slate-600'}`}
        >
          <Icon className="size-4" aria-hidden />
          {soSanh === null
            ? 'Chưa có kỳ trước để so sánh'
            : `${tang ? '+' : ''}${soSanh.toString().replace('.', ',')}% so với kỳ trước`}
        </p>
      )}
      {phu && <p className="mt-1 text-xs text-slate-600">{phu}</p>}
    </div>
  )
}
