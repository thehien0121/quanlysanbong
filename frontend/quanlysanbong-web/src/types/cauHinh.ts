export interface CauHinhCongKhai {
  tenCoSo: string
  diaChi: string
  soDienThoai: string
  emailLienHe: string
  gioMoCua: string
  gioDongCua: string
  soGioDuocHuy: number
  soNgayDatTruocToiDa: number
  soDonChoToiDa: number
  nganHang: string
  soTaiKhoan: string
  chuTaiKhoan: string
}

export interface CauHinhQuanLy {
  khoa: string
  giaTri: string
  moTa: string | null
  nhom: string
  kieu: 'Chuoi' | 'Email' | 'SoDienThoai' | 'SoTaiKhoan' | 'SoNguyen' | 'Gio' | 'Bool'
}
