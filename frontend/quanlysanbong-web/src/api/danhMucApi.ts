import { api } from '@/api/axiosClient'
import type { KhungGio, KhungGioQuanLy, KhungGioRequest, LoaiSan, LoaiSanQuanLy, LoaiSanRequest } from '@/types/danhMuc'

export const danhMucApi = {
  // Công khai
  loaiSan: async () => (await api.get<LoaiSan[]>('/loai-san')).data,
  khungGio: async () => (await api.get<KhungGio[]>('/khung-gio')).data,

  // Admin – loại sân
  loaiSanQuanLy: async () => (await api.get<LoaiSanQuanLy[]>('/quan-ly/loai-san')).data,
  taoLoaiSan: async (d: LoaiSanRequest) => (await api.post<LoaiSanQuanLy>('/quan-ly/loai-san', d)).data,
  suaLoaiSan: async (id: number, d: LoaiSanRequest) =>
    (await api.put<LoaiSanQuanLy>(`/quan-ly/loai-san/${id}`, d)).data,
  xoaLoaiSan: async (id: number) => {
    await api.delete(`/quan-ly/loai-san/${id}`)
  },

  // Admin – khung giờ
  khungGioQuanLy: async () => (await api.get<KhungGioQuanLy[]>('/quan-ly/khung-gio')).data,
  taoKhungGio: async (d: KhungGioRequest) => (await api.post<KhungGioQuanLy>('/quan-ly/khung-gio', d)).data,
  suaKhungGio: async (id: number, d: KhungGioRequest) =>
    (await api.put<KhungGioQuanLy>(`/quan-ly/khung-gio/${id}`, d)).data,
  xoaKhungGio: async (id: number) => {
    await api.delete(`/quan-ly/khung-gio/${id}`)
  },
}
