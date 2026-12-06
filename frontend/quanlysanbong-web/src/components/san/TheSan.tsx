import { CalendarDays, ImageOff } from 'lucide-react'
import { Link } from 'react-router'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import type { SanCongKhai } from '@/types/san'
import { dinhDangTien } from '@/utils/dinhDang'

export function AnhSan({
  duongDan,
  ten,
  className = '',
}: {
  duongDan: string | null
  ten: string
  className?: string
}) {
  return duongDan ? (
    <img src={duongDan} alt={ten} width={640} height={400} loading="lazy" className={`object-cover ${className}`} />
  ) : (
    <div
      className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className}`}
      role="img"
      aria-label={`${ten} – chưa có ảnh`}
    >
      <ImageOff className="size-8" aria-hidden />
    </div>
  )
}

export function TheSan({ san }: { san: SanCongKhai }) {
  const baoTri = san.trangThai === 'BaoTri'
  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <Link to={`/san/${san.id}`} className="block focus-visible:outline-2 focus-visible:outline-brand-600">
        <AnhSan duongDan={san.anhDaiDien} ten={san.tenSan} className="aspect-[8/5] w-full" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-slate-900">
              <Link to={`/san/${san.id}`} className="hover:text-brand-700">
                {san.tenSan}
              </Link>
            </h3>
            <p className="text-sm text-slate-600">{san.loaiSan.tenLoai}</p>
          </div>
          {baoTri && <NhanTrangThai loai="san" trangThai="BaoTri" />}
        </div>
        <p className="text-lg font-bold tabular-nums text-brand-700">
          {dinhDangTien(san.giaThue)} <span className="text-sm font-normal text-slate-500">/ 90 phút</span>
        </p>
        <Link
          to={`/dat-san?sanId=${san.id}`}
          className="mt-auto inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 max-sm:min-h-11"
        >
          <CalendarDays className="size-4" aria-hidden /> Xem lịch
        </Link>
      </div>
    </article>
  )
}
