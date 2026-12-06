import '@/styles/in-k80.css'
import type { HoaDon } from '@/types/hoaDon'
import { dinhDangNgay, dinhDangNgayGio, dinhDangTien } from '@/utils/dinhDang'
import { NHAN_HINH_THUC } from '@/utils/trangThai'

const Gach = () => (
  <p className="my-1 overflow-hidden whitespace-nowrap" aria-hidden>
    {'- '.repeat(40)}
  </p>
)

const Dong = ({ trai, phai, dam }: { trai: string; phai: string; dam?: boolean }) => (
  <div className={`flex justify-between gap-2 ${dam ? 'font-bold' : ''}`}>
    <span>{trai}</span>
    <span className="text-right tabular-nums">{phai}</span>
  </div>
)

/** Hóa đơn khổ K80: nhìn giống tờ giấy trên màn hình, in ra chỉ còn vùng này (xem in-k80.css). */
export function HoaDonK80({ hd }: { hd: HoaDon }) {
  return (
    <article className="vung-in mx-auto p-3 shadow-lg ring-1 ring-slate-200" aria-label={`Hóa đơn ${hd.maHoaDon}`}>
      <header className="text-center">
        <h1 className="text-sm font-bold uppercase">{hd.coSo.tenCoSo}</h1>
        <p>{hd.coSo.diaChi}</p>
        <p>ĐT: {hd.coSo.soDienThoai}</p>
      </header>
      <Gach />
      <p className="text-center text-sm font-bold">HÓA ĐƠN THANH TOÁN</p>
      <Dong trai="Số HĐ:" phai={hd.maHoaDon} />
      <Dong trai="Mã đơn:" phai={hd.datSan.maDon} />
      <Dong trai="Ngày lập:" phai={dinhDangNgayGio(hd.ngayLap)} />
      <Dong trai="Thu ngân:" phai={hd.nhanVien} />
      <Gach />
      <Dong trai="Khách:" phai={hd.khachHang.hoTen} />
      <Dong trai="SĐT:" phai={hd.khachHang.soDienThoai} />
      <Gach />
      <p className="font-bold">
        {hd.datSan.tenSan} ({hd.datSan.loaiSan})
      </p>
      <p>Ngày đá: {dinhDangNgay(hd.datSan.ngayDa)}</p>
      {hd.datSan.khungGio.map((k) => (
        <Dong key={k.gioBatDau} trai={`${k.gioBatDau}-${k.gioKetThuc}`} phai={dinhDangTien(k.donGia)} />
      ))}
      <Gach />
      <Dong trai="Tổng tiền:" phai={dinhDangTien(hd.tongTien)} />
      <Dong trai="Đã đặt cọc:" phai={`-${dinhDangTien(hd.tienCoc)}`} />
      <Dong trai="CÒN PHẢI TRẢ:" phai={dinhDangTien(hd.soTienThanhToan)} dam />
      <Dong trai="Hình thức:" phai={NHAN_HINH_THUC[hd.hinhThucThanhToan]} />
      {hd.ghiChu && <p className="mt-1">Ghi chú: {hd.ghiChu}</p>}
      <Gach />
      <p className="text-center">Cảm ơn quý khách – hẹn gặp lại!</p>
    </article>
  )
}
