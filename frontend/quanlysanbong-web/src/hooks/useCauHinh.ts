import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cauHinhApi } from '@/api/cauHinhApi'

export function useCauHinhQuanLy() {
  return useQuery({ queryKey: ['cau-hinh', 'quan-ly'], queryFn: cauHinhApi.layQuanLy })
}

export function useCapNhatCauHinh() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: cauHinhApi.capNhat,
    // Làm mới cả cấu hình công khai để header/footer của trang khách cập nhật theo
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cau-hinh'] }),
  })
}
