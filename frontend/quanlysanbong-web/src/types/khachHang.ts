import type { DatSanQuanLyTomTat } from './datSan'
import type { KetQuaPhanTrang } from './api'

export interface KhachHangQuanLy {
  id: number
  hoTen: string
  soDienThoai: string
  email: string | null
  coTaiKhoan: boolean
  soDon: number
  lanDatGanNhat: string | null
}

export interface KhachGoiY {
  id: number
  hoTen: string
  soDienThoai: string
  email: string | null
}

export interface KhachHangChiTiet {
  id: number
  hoTen: string
  soDienThoai: string
  email: string | null
  coTaiKhoan: boolean
  ghiChu: string | null
  ngayTao: string
  thongKe: { tongDon: number; hoanThanh: number; daHuy: number; khongDen: number }
  don: KetQuaPhanTrang<DatSanQuanLyTomTat>
}
