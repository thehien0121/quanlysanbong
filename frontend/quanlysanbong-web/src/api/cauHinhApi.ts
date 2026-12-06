import { api } from '@/api/axiosClient'
import type { CauHinhQuanLy } from '@/types/cauHinh'

export const cauHinhApi = {
  layQuanLy: async () => (await api.get<CauHinhQuanLy[]>('/quan-ly/cau-hinh')).data,
  capNhat: async (thayDoi: Record<string, string>) =>
    (await api.put<CauHinhQuanLy[]>('/quan-ly/cau-hinh', thayDoi)).data,
}
