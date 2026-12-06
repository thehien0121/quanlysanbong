import { api } from '@/api/axiosClient'
import type { CauHinhCongKhai } from '@/types/cauHinh'
import type { LichSan } from '@/types/lichSan'
import type { SanChiTietCongKhai, SanCongKhai } from '@/types/san'

export const congKhaiApi = {
  layCauHinh: async () => (await api.get<CauHinhCongKhai>('/cau-hinh/cong-khai')).data,
  danhSachSan: async (loaiSanId?: number) => (await api.get<SanCongKhai[]>('/san', { params: { loaiSanId } })).data,
  chiTietSan: async (id: number) => (await api.get<SanChiTietCongKhai>(`/san/${id}`)).data,
  lichSan: async (ngay: string, loaiSanId?: number) =>
    (await api.get<LichSan>('/lich-san', { params: { ngay, loaiSanId } })).data,
}
