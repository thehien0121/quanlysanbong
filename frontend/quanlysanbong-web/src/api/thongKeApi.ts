import { api } from '@/api/axiosClient'
import type { ThongKeHomNay } from '@/types/datSan'
import type { DoanhThuNgay, KhoangNgay, ThongKeKhungGio, ThongKeSan, TongQuan } from '@/types/thongKe'

const goc = '/quan-ly/thong-ke'

export const thongKeApi = {
  homNay: async () => (await api.get<ThongKeHomNay>(`${goc}/hom-nay`)).data,
  tongQuan: async (k: KhoangNgay) => (await api.get<TongQuan>(`${goc}/tong-quan`, { params: k })).data,
  doanhThuTheoNgay: async (k: KhoangNgay) =>
    (await api.get<DoanhThuNgay[]>(`${goc}/doanh-thu-theo-ngay`, { params: k })).data,
  theoSan: async (k: KhoangNgay) => (await api.get<ThongKeSan[]>(`${goc}/theo-san`, { params: k })).data,
  theoKhungGio: async (k: KhoangNgay) =>
    (await api.get<ThongKeKhungGio[]>(`${goc}/theo-khung-gio`, { params: k })).data,
  xuatExcel: async (k: KhoangNgay) => await api.get<Blob>(`${goc}/xuat-excel`, { params: k, responseType: 'blob' }),
}
