import { useQuery } from '@tanstack/react-query'
import { thongKeApi } from '@/api/thongKeApi'

/** Số liệu hôm nay: tự làm mới mỗi 60 giây (badge sidebar + bảng điều khiển dùng chung). */
export function useThongKeHomNay() {
  return useQuery({ queryKey: ['thong-ke', 'hom-nay'], queryFn: thongKeApi.homNay, refetchInterval: 60_000 })
}
