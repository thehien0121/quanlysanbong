import { ArrowLeft, Printer } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { HoaDonK80 } from '@/components/hoaDon/HoaDonK80'
import { Button } from '@/components/ui/Button'
import { ODangTai } from '@/components/ui/ODangTai'
import { ThongBao } from '@/components/ui/ThongBao'
import { useHoaDon } from '@/hooks/useHoaDon'
import { layThongBaoLoi } from '@/utils/loi'

/** M25 – Trang in hóa đơn K80: không dùng AdminLayout; `?in=1` tự mở hộp thoại in. */
export function InHoaDon() {
  const id = Number(useParams().id)
  const [params] = useSearchParams()
  const { data: hd, isLoading, error } = useHoaDon(id)
  const tuIn = params.get('in') === '1'

  useEffect(() => {
    if (!hd || !tuIn) return
    const t = setTimeout(() => window.print(), 300) // chờ vẽ xong rồi mới in
    return () => clearTimeout(t)
  }, [hd, tuIn])

  return (
    <div className="min-h-dvh bg-slate-100 px-4 py-6">
      <div className="mx-auto mb-4 flex max-w-xl items-center justify-between gap-3 print:hidden">
        <Link
          to={hd ? `/admin/dat-san/${hd.datSan.id}` : '/admin/hoa-don'}
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-brand-700"
        >
          <ArrowLeft className="size-4" aria-hidden /> Quay lại đơn
        </Link>
        <Button icon={Printer} onClick={() => window.print()} disabled={!hd}>
          In hóa đơn
        </Button>
      </div>
      {isLoading ? (
        <ODangTai />
      ) : error || !hd ? (
        <div className="mx-auto max-w-xl">
          <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tìm thấy hóa đơn')}</ThongBao>
        </div>
      ) : (
        <HoaDonK80 hd={hd} />
      )}
    </div>
  )
}
