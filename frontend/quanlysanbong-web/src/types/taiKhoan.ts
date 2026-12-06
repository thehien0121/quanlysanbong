export interface TaiKhoan {
  id: number
  hoTen: string
  email: string
  soDienThoai: string | null
  vaiTro: string
  biKhoa: boolean
  ngayTao: string
}

export interface LocTaiKhoan {
  vaiTro?: string
  tuKhoa?: string
  trangThai?: 'HoatDong' | 'BiKhoa'
  trang: number
  kichThuoc: number
}

export interface TaoTaiKhoanRequest {
  hoTen: string
  email: string
  soDienThoai: string
  matKhau: string
  vaiTro: 'NhanVien' | 'Admin'
}
