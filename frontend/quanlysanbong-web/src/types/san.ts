export type TrangThaiSan = 'HoatDong' | 'BaoTri' | 'NgungHoatDong'

export interface HinhAnhSan {
  id: number
  duongDan: string
  laAnhDaiDien: boolean
  thuTu: number
}

export interface SanTomTatQuanLy {
  id: number
  tenSan: string
  loaiSanId: number
  loaiSan: string
  giaThue: number
  trangThai: TrangThaiSan
  anhDaiDien: string | null
  soAnh: number
}

export interface SanChiTietQuanLy {
  id: number
  tenSan: string
  loaiSanId: number
  loaiSan: string
  giaThue: number
  moTa: string | null
  trangThai: TrangThaiSan
  hinhAnh: HinhAnhSan[]
  soDonSapToi: number
}

export interface SanRequest {
  tenSan: string
  loaiSanId: number
  giaThue: number
  moTa?: string
  trangThai: TrangThaiSan
}

export interface LocSanQuanLy {
  loaiSanId?: number
  trangThai?: TrangThaiSan
  tuKhoa?: string
}

// ===== Công khai (khách) =====
export interface LoaiSanTomTat {
  id: number
  tenLoai: string
  soNguoiMoiDoi: number
}

export interface SanCongKhai {
  id: number
  tenSan: string
  loaiSan: LoaiSanTomTat
  giaThue: number
  trangThai: TrangThaiSan
  anhDaiDien: string | null
}

export interface SanChiTietCongKhai {
  id: number
  tenSan: string
  loaiSan: LoaiSanTomTat
  giaThue: number
  trangThai: TrangThaiSan
  moTa: string | null
  hinhAnh: { duongDan: string; laAnhDaiDien: boolean }[]
}
