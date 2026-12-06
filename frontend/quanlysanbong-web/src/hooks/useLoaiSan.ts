import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { danhMucApi } from '@/api/danhMucApi'
import type { LoaiSanRequest } from '@/types/danhMuc'

/** Loại sân công khai – dùng cho bộ lọc ở trang khách và form sân. */
export function useLoaiSanCongKhai() {
  return useQuery({ queryKey: ['loai-san', 'cong-khai'], queryFn: danhMucApi.loaiSan, staleTime: 5 * 60_000 })
}

export function useLoaiSanQuanLy() {
  return useQuery({ queryKey: ['loai-san', 'quan-ly'], queryFn: danhMucApi.loaiSanQuanLy })
}

export function useLuuLoaiSan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, duLieu }: { id?: number; duLieu: LoaiSanRequest }) =>
      id ? danhMucApi.suaLoaiSan(id, duLieu) : danhMucApi.taoLoaiSan(duLieu),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['loai-san'] }),
  })
}

export function useXoaLoaiSan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: danhMucApi.xoaLoaiSan,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['loai-san'] }),
  })
}
