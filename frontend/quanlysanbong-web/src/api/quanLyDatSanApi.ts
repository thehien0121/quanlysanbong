import { api } from '@/api/axiosClient'
import type { KetQuaPhanTrang } from '@/types/api'
import type { DatSanChiTiet, DatSanQuanLyTomTat, LocDonQuanLy, TaoDatTaiQuayRequest } from '@/types/datSan'
import type { DuLieuLuoi } from '@/types/lichSan'

const dung = (id: number) => `/quan-ly/dat-san/${id}`

export const quanLyDatSanApi = {
  lich: async (ngay: string, loaiSanId?: number) =>
    (
      await api.get<DuLieuLuoi & { ngayHienTai: string; gioHienTai: string }>('/quan-ly/lich-san', {
        params: { ngay, loaiSanId },
      })
    ).data,
  danhSach: async (loc: LocDonQuanLy) =>
    (
      await api.get<KetQuaPhanTrang<DatSanQuanLyTomTat>>('/quan-ly/dat-san', {
        params: loc,
        paramsSerializer: { indexes: null },
      })
    ).data,
  chiTiet: async (id: number) => (await api.get<DatSanChiTiet>(dung(id))).data,
  taoTaiQuay: async (d: TaoDatTaiQuayRequest) => (await api.post<DatSanChiTiet>('/quan-ly/dat-san', d)).data,
  xacNhan: async (id: number, tienCoc: number) =>
    (await api.post<DatSanChiTiet>(`${dung(id)}/xac-nhan`, { tienCoc })).data,
  tuChoi: async (id: number, lyDo: string) => (await api.post<DatSanChiTiet>(`${dung(id)}/tu-choi`, { lyDo })).data,
  nhanSan: async (id: number) => (await api.post<DatSanChiTiet>(`${dung(id)}/nhan-san`)).data,
  khongDen: async (id: number) => (await api.post<DatSanChiTiet>(`${dung(id)}/khong-den`)).data,
  huy: async (id: number, lyDo: string) => (await api.post<DatSanChiTiet>(`${dung(id)}/huy`, { lyDo })).data,
}
