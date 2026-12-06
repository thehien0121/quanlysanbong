import { api } from '@/api/axiosClient'
import type { HinhThucThanhToan } from '@/types/datSan'
import type { DanhSachHoaDon, HoaDon, LocHoaDon } from '@/types/hoaDon'

export const hoaDonApi = {
  thanhToan: async (datSanId: number, d: { hinhThucThanhToan: HinhThucThanhToan; ghiChu?: string }) =>
    (await api.post<HoaDon>(`/quan-ly/dat-san/${datSanId}/thanh-toan`, d)).data,
  lay: async (id: number) => (await api.get<HoaDon>(`/quan-ly/hoa-don/${id}`)).data,
  danhSach: async (loc: LocHoaDon) => (await api.get<DanhSachHoaDon>('/quan-ly/hoa-don', { params: loc })).data,
}
