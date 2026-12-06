export type TrangThaiDatSan = 'ChoXacNhan' | 'DaXacNhan' | 'DaNhanSan' | 'HoanThanh' | 'DaHuy' | 'KhongDen'
export type NguonDat = 'Online' | 'TaiQuay'
export type HinhThucThanhToan = 'TienMat' | 'ChuyenKhoan'

export type ThaoTacDon = 'XacNhan' | 'TuChoi' | 'NhanSan' | 'KhongDen' | 'ThanhToan' | 'Huy'

export interface TaoDatSanRequest {
  sanId: number
  ngayDa: string
  khungGioIds: number[]
  ghiChu?: string
}

export interface DatSanTomTat {
  id: number
  maDon: string
  tenSan: string
  ngayDa: string
  khungGio: string[]
  tongTien: number
  trangThai: TrangThaiDatSan
  ngayTao: string
}

export interface KhungGioTrongDon {
  khungGioId: number
  gioBatDau: string
  gioKetThuc: string
  donGia: number
}

export interface HoaDonTrongDon {
  id: number
  maHoaDon: string
  tongTien: number
  tienCoc: number
  soTienThanhToan: number
  hinhThucThanhToan: HinhThucThanhToan
  ngayLap: string
}

export interface DatSanChiTiet {
  id: number
  maDon: string
  khachHang: { id: number; hoTen: string; soDienThoai: string; email: string | null; coTaiKhoan: boolean }
  san: { id: number; tenSan: string; loaiSan: string; soDienThoai: string | null }
  ngayDa: string
  chiTiet: KhungGioTrongDon[]
  tongTien: number
  tienCoc: number
  trangThai: TrangThaiDatSan
  nguonDat: NguonDat
  ghiChu: string | null
  ngayTao: string
  nguoiTao: string | null
  thoiGianXacNhan: string | null
  nguoiXacNhan: string | null
  thoiGianNhanSan: string | null
  thoiGianHuy: string | null
  nguoiHuy: string | null
  lyDoHuy: string | null
  coTheHuy: boolean
  hanHuy: string | null
  hanXacNhan: string | null
  hoaDon: HoaDonTrongDon | null
  thaoTacHopLe: ThaoTacDon[]
  tenKhacVoiHoSo: boolean
}

export interface LocDonCuaToi {
  trangThai?: TrangThaiDatSan[]
  trang?: number
  kichThuoc?: number
}

export interface DatSanQuanLyTomTat {
  id: number
  maDon: string
  tenKhach: string
  soDienThoai: string
  tenSan: string
  ngayDa: string
  khungGio: string[]
  tongTien: number
  tienCoc: number
  nguonDat: NguonDat
  trangThai: TrangThaiDatSan
  ngayTao: string
}

export interface LocDonQuanLy {
  ngay?: string
  tuNgay?: string
  denNgay?: string
  trangThai?: TrangThaiDatSan[]
  nguonDat?: NguonDat
  sanId?: number
  tuKhoa?: string
  sapXep?: 'ngayDa' | 'ngayTao'
  trang?: number
  kichThuoc?: number
}

export interface TaoDatTaiQuayRequest {
  hoTen: string
  soDienThoai: string
  email?: string
  sanId: number
  ngayDa: string
  khungGioIds: number[]
  tienCoc: number
  ghiChu?: string
}

export interface ThongKeHomNay {
  soDonTheoTrangThai: Record<TrangThaiDatSan, number>
  soDonChoXacNhan: number
  soKhungDaDatHomNay: number
  tongKhungHomNay: number
  doanhThuHomNay: number
  donSapToi: DatSanQuanLyTomTat[]
}
