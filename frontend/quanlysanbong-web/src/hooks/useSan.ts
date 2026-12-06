import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { sanApi } from '@/api/sanApi'
import type { LocSanQuanLy, SanRequest } from '@/types/san'

export function useDanhSachSanQuanLy(loc: LocSanQuanLy) {
  return useQuery({
    queryKey: ['san', 'quan-ly', 'danh-sach', loc],
    queryFn: () => sanApi.danhSachQuanLy(loc),
    placeholderData: keepPreviousData,
  })
}

export function useSanQuanLy(id: number | undefined) {
  return useQuery({
    queryKey: ['san', 'quan-ly', id],
    queryFn: () => sanApi.chiTietQuanLy(id!),
    enabled: id !== undefined,
  })
}

/** Mọi thay đổi sân/ảnh làm mới cả phần quản lý lẫn phần công khai. */
function useLamMoiSan() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ['san'] })
}

export function useLuuSan() {
  const lamMoi = useLamMoiSan()
  return useMutation({
    mutationFn: ({ id, duLieu }: { id?: number; duLieu: SanRequest }) =>
      id ? sanApi.sua(id, duLieu) : sanApi.tao(duLieu),
    onSuccess: lamMoi,
  })
}

export function useXoaSan() {
  const lamMoi = useLamMoiSan()
  return useMutation({ mutationFn: sanApi.xoa, onSuccess: lamMoi })
}

export function useThemAnhSan(id: number) {
  const lamMoi = useLamMoiSan()
  return useMutation({
    mutationFn: ({ tep, tienTrinh }: { tep: File[]; tienTrinh?: (p: number) => void }) =>
      sanApi.themAnh(id, tep, tienTrinh),
    onSuccess: lamMoi,
  })
}

export function useDatAnhDaiDien(id: number) {
  const lamMoi = useLamMoiSan()
  return useMutation({ mutationFn: (anhId: number) => sanApi.datDaiDien(id, anhId), onSuccess: lamMoi })
}

export function useSapXepAnh(id: number) {
  const lamMoi = useLamMoiSan()
  return useMutation({ mutationFn: (anhIds: number[]) => sanApi.sapXepAnh(id, anhIds), onSuccess: lamMoi })
}

export function useXoaAnhSan(id: number) {
  const lamMoi = useLamMoiSan()
  return useMutation({ mutationFn: (anhId: number) => sanApi.xoaAnh(id, anhId), onSuccess: lamMoi })
}
