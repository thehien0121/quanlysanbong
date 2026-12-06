import type { HinhThucThanhToan } from './datSan'

export interface HoaDon {
  id: number
  maHoaDon: string
  ngayLap: string
  datSan: {
    id: number
    maDon: string
    tenSan: string
    loaiSan: string
    ngayDa: string
    khungGio: { gioBatDau: string; gioKetThuc: string; donGia: number }[]
  }
  khachHang: { hoTen: string; soDienThoai: string }
  tongTien: number
  tienCoc: number
  soTienThanhToan: number
  hinhThucThanhToan: HinhThucThanhToan
  ghiChu: string | null
  nhanVien: string
  coSo: { tenCoSo: string; diaChi: string; soDienThoai: string }
}

export interface HoaDonTomTat {
  id: number
  maHoaDon: string
  datSanId: number
  maDon: string
  tenKhach: string
  soDienThoai: string
  ngayLap: string
  tongTien: number
  tienCoc: number
  soTienThanhToan: number
  hinhThucThanhToan: HinhThucThanhToan
  nhanVien: string
}

export interface DanhSachHoaDon {
  duLieu: HoaDonTomTat[]
  tongSo: number
  trang: number
  kichThuoc: number
  tongCongTongTien: number
  tongCongTienCoc: number
  tongCongDaThu: number
}

export interface LocHoaDon {
  tuNgay?: string
  denNgay?: string
  hinhThuc?: HinhThucThanhToan
  tuKhoa?: string
  trang?: number
  kichThuoc?: number
}
