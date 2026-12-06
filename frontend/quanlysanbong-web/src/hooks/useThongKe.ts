import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { thongKeApi } from '@/api/thongKeApi'
import type { KhoangNgay } from '@/types/thongKe'

const tuy = { placeholderData: keepPreviousData, staleTime: 30_000 }

export const useTongQuan = (k: KhoangNgay) =>
  useQuery({ queryKey: ['thong-ke', 'tong-quan', k], queryFn: () => thongKeApi.tongQuan(k), ...tuy })
export const useDoanhThuTheoNgay = (k: KhoangNgay) =>
  useQuery({ queryKey: ['thong-ke', 'theo-ngay', k], queryFn: () => thongKeApi.doanhThuTheoNgay(k), ...tuy })
export const useTheoSan = (k: KhoangNgay) =>
  useQuery({ queryKey: ['thong-ke', 'theo-san', k], queryFn: () => thongKeApi.theoSan(k), ...tuy })
export const useTheoKhungGio = (k: KhoangNgay) =>
  useQuery({ queryKey: ['thong-ke', 'theo-khung-gio', k], queryFn: () => thongKeApi.theoKhungGio(k), ...tuy })
