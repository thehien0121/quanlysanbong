import { CheckCircle2 } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ThongTinChuyenKhoan } from '@/components/datSan/ThongTinChuyenKhoan'
import { NutSaoChep } from '@/components/ui/NutSaoChep'
import { ODangTai } from '@/components/ui/ODangTai'
import { useChiTietDonCuaToi } from '@/hooks/useDatSan'
import { KhongTimThay } from '@/pages/TrangLoi'
import { dinhDangNgay, dinhDangNgayGio, dinhDangTien } from '@/utils/dinhDang'

/** M05 – Đặt sân thành công. */
export function DatSanThanhCong() {
  const { id } = useParams()
  const { data: don, isLoading, error } = useChiTietDonCuaToi(Number(id))
  if (isLoading) return <ODangTai chieuCao="h-96" />
  if (error || !don) return <KhongTimThay />

  const lopNut =
    'inline-flex cursor-pointer items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 max-sm:min-h-11'
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <CheckCircle2 className="size-9" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Đặt sân thành công!</h1>
        <p className="mt-1 text-sm text-slate-600">
          Đơn của bạn đang chờ nhân viên xác nhận. Chúng tôi sẽ gửi email khi đơn được duyệt.
        </p>
        <div className="mt-5 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3 shadow-sm ring-1 ring-slate-200">
          <span className="text-2xl font-bold tracking-wider tabular-nums text-brand-800">{don.maDon}</span>
          <NutSaoChep giaTri={don.maDon} nhan="Sao chép mã đơn" />
        </div>
      </div>

      <section className="mt-6 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200" aria-label="Tóm tắt đơn">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Sân</dt>
            <dd className="font-semibold">
              {don.san.tenSan} · {don.san.loaiSan}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Ngày đá</dt>
            <dd className="font-semibold tabular-nums">{dinhDangNgay(don.ngayDa)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Khung giờ</dt>
            <dd className="text-right font-semibold tabular-nums">
              {don.chiTiet.map((c) => `${c.gioBatDau}–${c.gioKetThuc}`).join(', ')}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-slate-100 pt-2">
            <dt className="text-slate-600">Tổng tiền</dt>
            <dd className="text-lg font-bold tabular-nums text-brand-700">{dinhDangTien(don.tongTien)}</dd>
          </div>
        </dl>
      </section>

      <div className="mt-4">
        <ThongTinChuyenKhoan noiDung={don.maDon} />
      </div>

      {don.hanXacNhan && (
        <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
          Đơn sẽ tự hủy nếu chưa được xác nhận trước{' '}
          <strong className="tabular-nums">{dinhDangNgayGio(don.hanXacNhan)}</strong>.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to={`/tai-khoan/don-dat/${don.id}`} className={`${lopNut} bg-brand-600 text-white hover:bg-brand-700`}>
          Xem đơn của tôi
        </Link>
        <Link to="/dat-san" className={`${lopNut} bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50`}>
          Đặt thêm
        </Link>
      </div>
    </div>
  )
}
