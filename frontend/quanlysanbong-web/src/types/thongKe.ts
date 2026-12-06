import type { TrangThaiDatSan } from './datSan'

export interface KhoangNgay {
  tuNgay: string
  denNgay: string
}

export interface TongQuan {
  tuNgay: string
  denNgay: string
  doanhThu: number
  soDon: number
  soDonTheoTrangThai: Record<TrangThaiDatSan, number>
  soDonTheoNguon: Record<'Online' | 'TaiQuay', number>
  tyLeHuy: number
  tyLeLapDay: number
  soKhachMoi: number
  soSanhKyTruoc: { doanhThu: number | null }
}

export interface DoanhThuNgay {
  ngay: string
  doanhThu: number
  soHoaDon: number
}

export interface ThongKeSan {
  sanId: number
  tenSan: string
  loaiSan: string
  doanhThu: number
  soKhungDaDat: number
  tyLeLapDay: number
}

export interface ThongKeKhungGio {
  khungGioId: number
  gioBatDau: string
  gioKetThuc: string
  soLuotDat: number
}
