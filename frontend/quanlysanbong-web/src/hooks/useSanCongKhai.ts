import { useQuery } from '@tanstack/react-query'
import { congKhaiApi } from '@/api/congKhaiApi'

export function useDanhSachSanCongKhai(loaiSanId?: number) {
  return useQuery({
    queryKey: ['san', 'cong-khai', loaiSanId ?? 'tat-ca'],
    queryFn: () => congKhaiApi.danhSachSan(loaiSanId),
    staleTime: 60_000,
  })
}

export function useChiTietSanCongKhai(id: number) {
  return useQuery({
    queryKey: ['san', 'cong-khai', 'chi-tiet', id],
    queryFn: () => congKhaiApi.chiTietSan(id),
    enabled: Number.isFinite(id),
    staleTime: 60_000,
  })
}
