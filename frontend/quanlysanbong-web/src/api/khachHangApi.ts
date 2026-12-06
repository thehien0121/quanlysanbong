import { api } from '@/api/axiosClient'
import type { KetQuaPhanTrang } from '@/types/api'
import type { KhachGoiY, KhachHangChiTiet, KhachHangQuanLy } from '@/types/khachHang'

export const khachHangApi = {
  danhSach: async (tuKhoa: string | undefined, trang: number) =>
    (await api.get<KetQuaPhanTrang<KhachHangQuanLy>>('/quan-ly/khach-hang', { params: { tuKhoa, trang } })).data,
  goiY: async (sdt: string) => (await api.get<KhachGoiY[]>('/quan-ly/khach-hang/goi-y', { params: { sdt } })).data,
  chiTiet: async (id: number, trang: number) =>
    (await api.get<KhachHangChiTiet>(`/quan-ly/khach-hang/${id}`, { params: { trang } })).data,
}
