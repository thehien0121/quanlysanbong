import { useQuery } from '@tanstack/react-query'
import { congKhaiApi } from '@/api/congKhaiApi'

export function useCauHinhCongKhai() {
  return useQuery({
    queryKey: ['cau-hinh', 'cong-khai'],
    queryFn: congKhaiApi.layCauHinh,
    staleTime: 5 * 60_000,
  })
}
