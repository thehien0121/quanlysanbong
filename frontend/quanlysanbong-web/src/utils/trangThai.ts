import type { HinhThucThanhToan, NguonDat, TrangThaiDatSan } from '@/types/datSan'
import type { TrangThaiSan } from '@/types/san'

export interface NhanMau {
  nhan: string
  /** Lớp Tailwind cho badge: nền nhạt + chữ đậm (tương phản ≥ 4.5:1) */
  lop: string
}

export const NHAN_DAT_SAN: Record<TrangThaiDatSan, NhanMau> = {
  ChoXacNhan: { nhan: 'Chờ xác nhận', lop: 'bg-amber-100 text-amber-900' },
  DaXacNhan: { nhan: 'Đã xác nhận', lop: 'bg-blue-100 text-blue-900' },
  DaNhanSan: { nhan: 'Đã nhận sân', lop: 'bg-violet-100 text-violet-900' },
  HoanThanh: { nhan: 'Hoàn thành', lop: 'bg-brand-100 text-brand-900' },
  DaHuy: { nhan: 'Đã hủy', lop: 'bg-slate-200 text-slate-800' },
  KhongDen: { nhan: 'Không đến', lop: 'bg-red-100 text-red-900' },
}

export const NHAN_SAN: Record<TrangThaiSan, NhanMau> = {
  HoatDong: { nhan: 'Hoạt động', lop: 'bg-brand-100 text-brand-900' },
  BaoTri: { nhan: 'Bảo trì', lop: 'bg-orange-100 text-orange-900' },
  NgungHoatDong: { nhan: 'Ngừng hoạt động', lop: 'bg-slate-200 text-slate-800' },
}

export const NHAN_TAI_KHOAN: Record<'HoatDong' | 'BiKhoa', NhanMau> = {
  HoatDong: { nhan: 'Hoạt động', lop: 'bg-brand-100 text-brand-900' },
  BiKhoa: { nhan: 'Bị khóa', lop: 'bg-red-100 text-red-900' },
}

export const NHAN_NGUON_DAT: Record<NguonDat, string> = { Online: 'Online', TaiQuay: 'Tại quầy' }

export const NHAN_HINH_THUC: Record<HinhThucThanhToan, string> = {
  TienMat: 'Tiền mặt',
  ChuyenKhoan: 'Chuyển khoản',
}

export const NHAN_VAI_TRO: Record<string, string> = {
  Admin: 'Quản trị viên',
  NhanVien: 'Nhân viên',
  KhachHang: 'Khách hàng',
}
