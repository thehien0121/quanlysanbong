import { api } from '@/api/axiosClient'
import type { KetQuaPhanTrang } from '@/types/api'
import type { DatSanChiTiet, DatSanTomTat, LocDonCuaToi, TaoDatSanRequest } from '@/types/datSan'

export const datSanApi = {
  tao: async (d: TaoDatSanRequest) => (await api.post<DatSanChiTiet>('/dat-san', d)).data,
  cuaToi: async (loc: LocDonCuaToi) =>
    (
      await api.get<KetQuaPhanTrang<DatSanTomTat>>('/dat-san/cua-toi', {
        params: loc,
        // trangThai=A&trangThai=B (không dùng dạng trangThai[]=A)
        paramsSerializer: { indexes: null },
      })
    ).data,
  chiTietCuaToi: async (id: number) => (await api.get<DatSanChiTiet>(`/dat-san/cua-toi/${id}`)).data,
  huyCuaToi: async (id: number, lyDo: string) =>
    (await api.post<DatSanChiTiet>(`/dat-san/cua-toi/${id}/huy`, { lyDo })).data,
}
