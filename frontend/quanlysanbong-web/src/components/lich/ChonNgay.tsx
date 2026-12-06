import { addDays, format, isSameDay, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'

const SO_NGAY_HIEN = 7
const dang = (d: Date) => format(d, 'yyyy-MM-dd')

interface Props {
  ngay: string
  homNay: string
  ngayToiDa: string
  onDoi: (ngay: string) => void
}

export function ChonNgay({ ngay, homNay, ngayToiDa, onDoi }: Props) {
  const dauKhoang = parseISO(homNay)
  const cuoiKhoang = parseISO(ngayToiDa)
  const [batDau, setBatDau] = useState(() => parseISO(ngay < homNay ? homNay : ngay))
  // Dải luôn nằm trong [homNay, ngayToiDa] và chứa ngày đang chọn khi mở trang
  const dau = batDau < dauKhoang ? dauKhoang : batDau
  const ngays = Array.from({ length: SO_NGAY_HIEN }, (_, i) => addDays(dau, i)).filter((d) => d <= cuoiKhoang)
  const duocLui = dau > dauKhoang
  const duocTien = addDays(dau, SO_NGAY_HIEN) <= cuoiKhoang

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setBatDau(addDays(dau, -SO_NGAY_HIEN))}
          disabled={!duocLui}
          aria-label="Tuần trước"
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <div className="flex flex-1 gap-2 overflow-x-auto py-1" role="group" aria-label="Chọn ngày">
          {ngays.map((d) => {
            const v = dang(d)
            const chon = v === ngay
            const laHomNay = isSameDay(d, dauKhoang)
            return (
              <button
                key={v}
                type="button"
                onClick={() => onDoi(v)}
                aria-pressed={chon}
                className={`flex min-h-14 min-w-16 flex-1 cursor-pointer flex-col items-center justify-center rounded-lg px-2 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${chon ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'}`}
              >
                <span className="text-xs font-medium">{laHomNay ? 'Hôm nay' : format(d, 'EEE', { locale: vi })}</span>
                <span className="tabular-nums">{format(d, 'dd/MM')}</span>
              </button>
            )
          })}
        </div>
        <button
          type="button"
          onClick={() => setBatDau(addDays(dau, SO_NGAY_HIEN))}
          disabled={!duocTien}
          aria-label="Tuần sau"
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  )
}
