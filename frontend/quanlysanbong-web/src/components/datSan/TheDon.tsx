import { CalendarDays, ChevronRight, Clock } from 'lucide-react'
import { Link } from 'react-router'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import type { DatSanTomTat } from '@/types/datSan'
import { dinhDangNgay, dinhDangTien } from '@/utils/dinhDang'

export function TheDon({ don, den }: { don: DatSanTomTat; den: string }) {
  return (
    <Link
      to={den}
      className="group block rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 hover:ring-brand-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold tabular-nums text-slate-900">{don.maDon}</p>
          <p className="text-sm text-slate-700">{don.tenSan}</p>
        </div>
        <NhanTrangThai loai="datSan" trangThai={don.trangThai} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <CalendarDays className="size-4" aria-hidden /> {dinhDangNgay(don.ngayDa)}
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Clock className="size-4" aria-hidden /> {don.khungGio.join(', ')}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="font-bold tabular-nums text-brand-700">{dinhDangTien(don.tongTien)}</p>
        <ChevronRight className="size-5 text-slate-400 group-hover:text-brand-600" aria-hidden />
      </div>
    </Link>
  )
}
