import { api } from '@/api/axiosClient'
import type { HinhAnhSan, LocSanQuanLy, SanChiTietQuanLy, SanRequest, SanTomTatQuanLy } from '@/types/san'

export const sanApi = {
  danhSachQuanLy: async (loc: LocSanQuanLy) => (await api.get<SanTomTatQuanLy[]>('/quan-ly/san', { params: loc })).data,
  chiTietQuanLy: async (id: number) => (await api.get<SanChiTietQuanLy>(`/quan-ly/san/${id}`)).data,
  tao: async (d: SanRequest) => (await api.post<SanChiTietQuanLy>('/quan-ly/san', d)).data,
  sua: async (id: number, d: SanRequest) => (await api.put<SanChiTietQuanLy>(`/quan-ly/san/${id}`, d)).data,
  xoa: async (id: number) => {
    await api.delete(`/quan-ly/san/${id}`)
  },

  themAnh: async (id: number, tep: File[], tienTrinh?: (phanTram: number) => void) => {
    const form = new FormData()
    tep.forEach((t) => form.append('tepAnh', t))
    return (
      await api.post<HinhAnhSan[]>(`/quan-ly/san/${id}/hinh-anh`, form, {
        onUploadProgress: (e) => tienTrinh?.(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
      })
    ).data
  },
  datDaiDien: async (id: number, anhId: number) => {
    await api.put(`/quan-ly/san/${id}/hinh-anh/${anhId}/dai-dien`)
  },
  sapXepAnh: async (id: number, anhIds: number[]) => {
    await api.put(`/quan-ly/san/${id}/hinh-anh/thu-tu`, { anhIds })
  },
  xoaAnh: async (id: number, anhId: number) => {
    await api.delete(`/quan-ly/san/${id}/hinh-anh/${anhId}`)
  },
}
