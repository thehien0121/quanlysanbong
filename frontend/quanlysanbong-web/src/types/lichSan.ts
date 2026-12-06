import type { TrangThaiDatSan } from './datSan'

export type TrangThaiO = 'Trong' | 'DaDat' | 'DaQua' | 'BaoTri'

export interface KhungGioLich {
  id: number
  gioBatDau: string
  gioKetThuc: string
}

export interface OLichDto {
  khungGioId: number
  trangThai: TrangThaiO
  /** Chỉ có ở lịch quản lý (nhân viên) */
  datSanId?: number | null
  maDon?: string | null
  tenKhach?: string | null
  trangThaiDon?: TrangThaiDatSan | null
}

export interface SanTrongLich {
  id: number
  tenSan: string
  loaiSanId: number
  loaiSan: string
  giaThue: number
  trangThai: 'HoatDong' | 'BaoTri'
  anhDaiDien: string | null
  o: OLichDto[]
}

export interface LichSan {
  ngay: string
  ngayToiDa: string
  ngayHienTai: string
  gioHienTai: string
  khungGio: KhungGioLich[]
  san: SanTrongLich[]
}

/** Một ô được chọn trên lưới. */
export interface OChon {
  sanId: number
  khungGioId: number
}

/** Phần dữ liệu mà LuoiLich cần – dùng chung cho lịch công khai và lịch quản lý. */
export type DuLieuLuoi = Pick<LichSan, 'ngay' | 'khungGio' | 'san'>
