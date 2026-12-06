import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { danhMucApi } from '@/api/danhMucApi'
import type { KhungGioRequest } from '@/types/danhMuc'

export function useKhungGioCongKhai() {
  return useQuery({ queryKey: ['khung-gio', 'cong-khai'], queryFn: danhMucApi.khungGio, staleTime: 5 * 60_000 })
}

export function useKhungGioQuanLy() {
  return useQuery({ queryKey: ['khung-gio', 'quan-ly'], queryFn: danhMucApi.khungGioQuanLy })
}

export function useLuuKhungGio() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, duLieu }: { id?: number; duLieu: KhungGioRequest }) =>
      id ? danhMucApi.suaKhungGio(id, duLieu) : danhMucApi.taoKhungGio(duLieu),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['khung-gio'] }),
  })
}

export function useXoaKhungGio() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: danhMucApi.xoaKhungGio,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['khung-gio'] }),
  })
}
