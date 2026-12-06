import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { hoaDonApi } from '@/api/hoaDonApi'
import type { HinhThucThanhToan } from '@/types/datSan'
import type { LocHoaDon } from '@/types/hoaDon'

export function useHoaDon(id: number) {
  return useQuery({
    queryKey: ['hoa-don', 'chi-tiet', id],
    queryFn: () => hoaDonApi.lay(id),
    enabled: Number.isFinite(id),
    staleTime: Infinity,
  })
}

export function useDanhSachHoaDon(loc: LocHoaDon) {
  return useQuery({
    queryKey: ['hoa-don', 'ds', loc],
    queryFn: () => hoaDonApi.danhSach(loc),
    placeholderData: keepPreviousData,
  })
}

export function useThanhToan(datSanId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (d: { hinhThucThanhToan: HinhThucThanhToan; ghiChu?: string }) => hoaDonApi.thanhToan(datSanId, d),
    // Cả khi lỗi 409 cũng tải lại để nút khớp trạng thái thật
    onSettled: () =>
      Promise.all(
        ['dat-san', 'lich-san-quan-ly', 'lich-san', 'thong-ke', 'hoa-don'].map((k) =>
          qc.invalidateQueries({ queryKey: [k] }),
        ),
      ),
  })
}
