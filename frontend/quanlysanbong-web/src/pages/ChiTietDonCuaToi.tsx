import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { DongThoiGianDon } from '@/components/datSan/DongThoiGianDon'
import { Button } from '@/components/ui/Button'
import { HopThoaiXacNhan } from '@/components/ui/HopThoaiXacNhan'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import { ODangTai } from '@/components/ui/ODangTai'
import { ThongBao } from '@/components/ui/ThongBao'
import { useChiTietDonCuaToi, useHuyDonCuaToi } from '@/hooks/useDatSan'
import { KhongTimThay } from '@/pages/TrangLoi'
import { NHAN_HINH_THUC, NHAN_NGUON_DAT } from '@/utils/trangThai'
import { dinhDangNgay, dinhDangNgayGio, dinhDangTien } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'

/** M07 – Chi tiết đơn của tôi. */
export function ChiTietDonCuaToi() {
  const id = Number(useParams().id)
  const { data: don, isLoading, error } = useChiTietDonCuaToi(id)
  const huy = useHuyDonCuaToi(id)
  const [moHuy, setMoHuy] = useState(false)

  if (isLoading) return <ODangTai chieuCao="h-96" />
  if (error || !don) return <KhongTimThay />

  const dangHieuLuc = don.trangThai === 'ChoXacNhan' || don.trangThai === 'DaXacNhan'
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        to="/tai-khoan/don-dat"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-brand-700"
      >
        <ArrowLeft className="size-4" aria-hidden /> Đơn của tôi
      </Link>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tabular-nums text-slate-900">{don.maDon}</h1>
          <p className="text-sm text-slate-600">
            Đặt {NHAN_NGUON_DAT[don.nguonDat].toLowerCase()} lúc {dinhDangNgayGio(don.ngayTao)}
          </p>
        </div>
        <NhanTrangThai loai="datSan" trangThai={don.trangThai} />
      </div>

      <div className="grid gap-5 md:grid-cols-5">
        <div className="space-y-5 md:col-span-3">
          <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-3 font-semibold text-slate-900">Thông tin đặt sân</h2>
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
              {don.ghiChu && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-600">Ghi chú</dt>
                  <dd className="text-right">{don.ghiChu}</dd>
                </div>
              )}
            </dl>
            <table className="mt-4 w-full text-sm">
              <caption className="sr-only">Các khung giờ trong đơn</caption>
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-600">
                  <th scope="col" className="py-2 font-medium">
                    Khung giờ
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Đơn giá
                  </th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {don.chiTiet.map((c) => (
                  <tr key={c.khungGioId} className="border-b border-slate-100">
                    <td className="py-2">
                      {c.gioBatDau}–{c.gioKetThuc}
                    </td>
                    <td className="py-2 text-right">{dinhDangTien(c.donGia)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="tabular-nums">
                <tr>
                  <th scope="row" className="py-2 text-left">
                    Tổng tiền
                  </th>
                  <td className="py-2 text-right text-lg font-bold text-brand-700">{dinhDangTien(don.tongTien)}</td>
                </tr>
                {don.tienCoc > 0 && (
                  <tr>
                    <th scope="row" className="py-1 text-left font-normal text-slate-600">
                      Đã đặt cọc
                    </th>
                    <td className="py-1 text-right">{dinhDangTien(don.tienCoc)}</td>
                  </tr>
                )}
              </tfoot>
            </table>
          </section>

          {don.hoaDon && (
            <section className="rounded-xl bg-brand-50 p-5 ring-1 ring-brand-200">
              <h2 className="mb-1 font-semibold text-brand-900">Đã thanh toán</h2>
              <p className="text-sm tabular-nums text-brand-900">
                Hóa đơn <strong>{don.hoaDon.maHoaDon}</strong> · {dinhDangNgayGio(don.hoaDon.ngayLap)}
              </p>
              <p className="text-sm tabular-nums text-brand-900">
                Số tiền thanh toán: <strong>{dinhDangTien(don.hoaDon.soTienThanhToan)}</strong> (
                {NHAN_HINH_THUC[don.hoaDon.hinhThucThanhToan]})
              </p>
            </section>
          )}

          {dangHieuLuc && (
            <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              {don.coTheHuy ? (
                <>
                  <p className="mb-3 text-sm text-slate-700">
                    Bạn được hủy đơn trước{' '}
                    <strong className="tabular-nums">{don.hanHuy && dinhDangNgayGio(don.hanHuy)}</strong>.
                  </p>
                  <Button kieu="nguyHiem" onClick={() => setMoHuy(true)}>
                    Hủy đơn
                  </Button>
                </>
              ) : (
                <ThongBao>
                  Đã quá hạn tự hủy đơn. Liên hệ{' '}
                  <a className="font-semibold underline" href={`tel:${don.san.soDienThoai}`}>
                    {don.san.soDienThoai}
                  </a>{' '}
                  để được hỗ trợ.
                </ThongBao>
              )}
            </section>
          )}
        </div>

        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:col-span-2">
          <h2 className="mb-4 font-semibold text-slate-900">Tiến trình</h2>
          <DongThoiGianDon don={don} />
        </section>
      </div>

      <HopThoaiXacNhan
        mo={moHuy}
        tieuDe="Hủy đơn đặt sân"
        noiDung={`Bạn chắc chắn muốn hủy đơn ${don.maDon}? Khung giờ sẽ được trả lại cho người khác đặt.`}
        nhanXacNhan="Hủy đơn"
        kieu="nguyHiem"
        yeuCauLyDo
        dangXuLy={huy.isPending}
        onDong={() => setMoHuy(false)}
        onXacNhan={(lyDo) =>
          huy.mutate(lyDo, {
            onSuccess: () => {
              setMoHuy(false)
              toast.success('Đã hủy đơn')
            },
            onError: (e) => {
              setMoHuy(false)
              toast.error(layThongBaoLoi(e))
            },
          })
        }
      />
    </div>
  )
}
