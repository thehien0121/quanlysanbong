import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { khachHangApi } from '@/api/khachHangApi'

export function useDanhSachKhach(tuKhoa: string | undefined, trang: number) {
  return useQuery({
    queryKey: ['khach-hang', 'ds', tuKhoa ?? '', trang],
    queryFn: () => khachHangApi.danhSach(tuKhoa, trang),
    placeholderData: keepPreviousData,
  })
}

export function useGoiYKhach(sdt: string) {
  return useQuery({
    queryKey: ['khach-hang', 'goi-y', sdt],
    queryFn: () => khachHangApi.goiY(sdt),
    enabled: sdt.length >= 3,
    staleTime: 30_000,
  })
}

export function useChiTietKhach(id: number, trang: number) {
  return useQuery({
    queryKey: ['khach-hang', 'chi-tiet', id, trang],
    queryFn: () => khachHangApi.chiTiet(id, trang),
    enabled: Number.isFinite(id),
    placeholderData: keepPreviousData,
  })
}
