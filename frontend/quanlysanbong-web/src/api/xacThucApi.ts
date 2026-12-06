import { api, lamMoiToken } from '@/api/axiosClient'
import { useAuthStore } from '@/stores/authStore'
import type { DangKyRequest, DangNhapRequest, DangNhapResponse, NguoiDung } from '@/types/api'

export const xacThucApi = {
  async dangNhap(duLieu: DangNhapRequest): Promise<NguoiDung> {
    const res = await api.post<DangNhapResponse>('/xac-thuc/dang-nhap', duLieu)
    useAuthStore.getState().datPhien(res.data)
    return res.data.nguoiDung
  },

  async dangKy(duLieu: DangKyRequest): Promise<NguoiDung> {
    const res = await api.post<NguoiDung>('/xac-thuc/dang-ky', duLieu)
    return res.data
  },

  async dangXuat(): Promise<void> {
    try {
      await api.post('/xac-thuc/dang-xuat')
    } finally {
      useAuthStore.getState().xoaPhien()
    }
  },

  /** Gọi khi mở/tải lại trang: dùng cookie refresh token để lấy lại phiên (nếu có). */
  async khoiPhucPhien(): Promise<void> {
    try {
      await lamMoiToken()
    } finally {
      useAuthStore.getState().danhDauDaKhoiTao()
    }
  },

  async layThongTinCuaToi(): Promise<NguoiDung> {
    const res = await api.get<NguoiDung>('/tai-khoan/toi')
    return res.data
  },
}
