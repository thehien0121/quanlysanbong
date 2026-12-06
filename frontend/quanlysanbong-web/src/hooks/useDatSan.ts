import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { datSanApi } from '@/api/datSanApi'
import type { LocDonCuaToi } from '@/types/datSan'

export function useTaoDon() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: datSanApi.tao,
    // Lịch phải tải lại cả khi lỗi 409 (có người đặt trước)
    onSettled: () => qc.invalidateQueries({ queryKey: ['lich-san'] }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['don-cua-toi'] }),
  })
}

export function useDonCuaToi(loc: LocDonCuaToi) {
  return useQuery({
    queryKey: ['don-cua-toi', 'ds', loc],
    queryFn: () => datSanApi.cuaToi(loc),
    placeholderData: (cu) => cu,
  })
}

export function useChiTietDonCuaToi(id: number) {
  return useQuery({
    queryKey: ['don-cua-toi', 'chi-tiet', id],
    queryFn: () => datSanApi.chiTietCuaToi(id),
    enabled: Number.isFinite(id),
  })
}

export function useHuyDonCuaToi(id: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (lyDo: string) => datSanApi.huyCuaToi(id, lyDo),
    onSuccess: (don) => {
      qc.setQueryData(['don-cua-toi', 'chi-tiet', id], don)
      qc.invalidateQueries({ queryKey: ['don-cua-toi', 'ds'] })
      qc.invalidateQueries({ queryKey: ['lich-san'] })
    },
  })
}
