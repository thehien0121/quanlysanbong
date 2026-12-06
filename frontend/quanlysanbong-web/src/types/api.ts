// Kiểu dữ liệu khớp với DTO của API (JSON camelCase)

export const VAI_TRO = {
  Admin: 'Admin',
  NhanVien: 'NhanVien',
  KhachHang: 'KhachHang',
} as const

export type VaiTro = (typeof VAI_TRO)[keyof typeof VAI_TRO]

export interface NguoiDung {
  id: number
  hoTen: string
  email: string
  soDienThoai: string | null
  vaiTro: VaiTro[]
}

export interface DangNhapResponse {
  accessToken: string
  hetHan: string
  nguoiDung: NguoiDung
}

export interface DangNhapRequest {
  email: string
  matKhau: string
}

export interface DangKyRequest {
  hoTen: string
  email: string
  soDienThoai: string
  matKhau: string
}

/** Lỗi API theo chuẩn ProblemDetails (RFC 9457) */
export interface ProblemDetails {
  status?: number
  title?: string
  detail?: string | null
  errors?: Record<string, string[]>
}

export interface KetQuaPhanTrang<T> {
  duLieu: T[]
  tongSo: number
  trang: number
  kichThuoc: number
}
