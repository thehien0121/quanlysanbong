import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { congKhaiApi } from '@/api/congKhaiApi'

/** Lịch trống theo ngày; tự làm mới mỗi 60 giây và khi quay lại tab. */
export function useLichSan(ngay: string, loaiSanId?: number) {
  return useQuery({
    queryKey: ['lich-san', ngay, loaiSanId ?? 'tat-ca'],
    queryFn: () => congKhaiApi.lichSan(ngay, loaiSanId),
    refetchInterval: 60_000,
    placeholderData: keepPreviousData,
  })
}
