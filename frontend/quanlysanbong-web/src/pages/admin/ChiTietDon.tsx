import { ArrowLeft, Printer } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { DongThoiGianDon } from '@/components/datSan/DongThoiGianDon'
import { ThanhThaoTacDon } from '@/components/datSan/ThanhThaoTacDon'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import { ODangTai } from '@/components/ui/ODangTai'
import { ThongBao } from '@/components/ui/ThongBao'
import { useChiTietDon } from '@/hooks/useQuanLyDatSan'
import { dinhDangNgay, dinhDangNgayGio, dinhDangTien } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'
import { NHAN_HINH_THUC, NHAN_NGUON_DAT } from '@/utils/trangThai'

/** M23 – Chi tiết đơn (nhân viên). */
export function ChiTietDon() {
  const id = Number(useParams().id)
  const { data: don, isLoading, error } = useChiTietDon(id)
  if (isLoading) return <ODangTai chieuCao="h-96" />
  if (error || !don) return <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tìm thấy đơn đặt sân')}</ThongBao>

  return (
    <div>
      <Link
        to="/admin/dat-san"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-brand-700"
      >
        <ArrowLeft className="size-4" aria-hidden /> Danh sách đơn
      </Link>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tabular-nums text-slate-900">{don.maDon}</h1>
          <p className="text-sm text-slate-600">
            {NHAN_NGUON_DAT[don.nguonDat]} · tạo lúc {dinhDangNgayGio(don.ngayTao)}
          </p>
        </div>
        <NhanTrangThai loai="datSan" trangThai={don.trangThai} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-3 font-semibold text-slate-900">Thông tin đặt sân</h2>
            <dl className="mb-4 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-600">Sân</dt>
                <dd className="font-semibold">
                  {don.san.tenSan} · {don.san.loaiSan}
                </dd>
              </div>
              <div>
                <dt className="text-slate-600">Ngày đá</dt>
                <dd className="font-semibold tabular-nums">{dinhDangNgay(don.ngayDa)}</dd>
              </div>
              {don.ghiChu && (
                <div className="sm:col-span-2">
                  <dt className="text-slate-600">Ghi chú</dt>
                  <dd>{don.ghiChu}</dd>
                </div>
              )}
            </dl>
            <table className="w-full text-sm">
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
                  <th scope="row" className="pt-3 text-left">
                    Tổng tiền
                  </th>
                  <td className="pt-3 text-right text-lg font-bold">{dinhDangTien(don.tongTien)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-1 text-left font-normal text-slate-600">
                    Đã cọc
                  </th>
                  <td className="py-1 text-right">{dinhDangTien(don.tienCoc)}</td>
                </tr>
                <tr>
                  <th scope="row" className="py-1 text-left font-semibold">
                    Còn lại
                  </th>
                  <td className="py-1 text-right text-lg font-bold text-brand-700">
                    {dinhDangTien(don.tongTien - don.tienCoc)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </section>
          <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-4 font-semibold text-slate-900">Tiến trình</h2>
            <DongThoiGianDon don={don} />
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-3 font-semibold text-slate-900">Khách hàng</h2>
            <p className="font-semibold">
              <Link to={`/admin/khach-hang/${don.khachHang.id}`} className="text-brand-700 hover:underline">
                {don.khachHang.hoTen}
              </Link>
            </p>
            <p className="text-sm tabular-nums text-slate-700">
              <a href={`tel:${don.khachHang.soDienThoai}`} className="hover:underline">
                {don.khachHang.soDienThoai}
              </a>
            </p>
            {don.khachHang.email && <p className="break-all text-sm text-slate-700">{don.khachHang.email}</p>}
            <p className="mt-1 text-xs text-slate-600">
              {don.khachHang.coTaiKhoan ? 'Có tài khoản' : 'Khách vãng lai (chưa có tài khoản)'}
            </p>
          </section>
          {don.hoaDon && (
            <section className="rounded-xl bg-brand-50 p-5 ring-1 ring-brand-200">
              <h2 className="mb-1 font-semibold text-brand-900">Đã thanh toán</h2>
              <p className="font-semibold tabular-nums">{don.hoaDon.maHoaDon}</p>
              <p className="text-sm tabular-nums text-brand-900">
                {dinhDangNgayGio(don.hoaDon.ngayLap)} · thu {dinhDangTien(don.hoaDon.soTienThanhToan)} ·{' '}
                {NHAN_HINH_THUC[don.hoaDon.hinhThucThanhToan]}
              </p>
              <Link
                to={`/admin/hoa-don/${don.hoaDon.id}`}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-brand-800 ring-1 ring-brand-300 hover:bg-brand-100"
              >
                <Printer className="size-4" aria-hidden /> Xem / In lại
              </Link>
            </section>
          )}
          <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-3 font-semibold text-slate-900">Thao tác</h2>
            <ThanhThaoTacDon don={don} />
          </section>
        </div>
      </div>
    </div>
  )
}
