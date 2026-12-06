import { addDays, endOfMonth, format, startOfMonth, startOfYear, subMonths } from 'date-fns'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { KhoangNgay } from '@/types/thongKe'

const d = (x: Date) => format(x, 'yyyy-MM-dd')

function cacLuaChon(h: Date): { nhan: string; khoang: KhoangNgay }[] {
  const thangTruoc = subMonths(h, 1)
  return [
    { nhan: 'Hôm nay', khoang: { tuNgay: d(h), denNgay: d(h) } },
    { nhan: '7 ngày', khoang: { tuNgay: d(addDays(h, -6)), denNgay: d(h) } },
    { nhan: 'Tháng này', khoang: { tuNgay: d(startOfMonth(h)), denNgay: d(h) } },
    { nhan: 'Tháng trước', khoang: { tuNgay: d(startOfMonth(thangTruoc)), denNgay: d(endOfMonth(thangTruoc)) } },
    { nhan: '30 ngày', khoang: { tuNgay: d(addDays(h, -29)), denNgay: d(h) } },
    { nhan: 'Năm nay', khoang: { tuNgay: d(startOfYear(h)), denNgay: d(h) } },
  ]
}

interface Props {
  khoang: KhoangNgay
  homNay: Date
  onDoi: (k: KhoangNgay) => void
  onXuatExcel: () => void
  dangXuat: boolean
}

export function BoLocKhoangNgay({ khoang, homNay, onDoi, onXuatExcel, dangXuat }: Props) {
  const lua = cacLuaChon(homNay)
  return (
    <div className="mb-5 space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn nhanh khoảng ngày">
        {lua.map((l) => {
          const chon = l.khoang.tuNgay === khoang.tuNgay && l.khoang.denNgay === khoang.denNgay
          return (
            <button
              key={l.nhan}
              type="button"
              aria-pressed={chon}
              onClick={() => onDoi(l.khoang)}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand-600 ${chon ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'}`}
            >
              {l.nhan}
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Input
          nhan="Từ ngày"
          type="date"
          value={khoang.tuNgay}
          max={khoang.denNgay}
          onChange={(e) => e.target.value && onDoi({ ...khoang, tuNgay: e.target.value })}
        />
        <Input
          nhan="Đến ngày"
          type="date"
          value={khoang.denNgay}
          min={khoang.tuNgay}
          onChange={(e) => e.target.value && onDoi({ ...khoang, denNgay: e.target.value })}
        />
        <Button icon={Download} onClick={onXuatExcel} dangXuLy={dangXuat} className="ml-auto">
          Xuất Excel
        </Button>
      </div>
    </div>
  )
}
