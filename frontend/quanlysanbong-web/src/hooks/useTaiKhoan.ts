import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { taiKhoanApi } from '@/api/taiKhoanApi'
import type { LocTaiKhoan } from '@/types/taiKhoan'

const KHOA = ['tai-khoan', 'quan-ly'] as const

export function useDanhSachTaiKhoan(loc: LocTaiKhoan) {
  return useQuery({
    queryKey: [...KHOA, loc],
    queryFn: () => taiKhoanApi.danhSach(loc),
    placeholderData: keepPreviousData,
  })
}

export function useTaoTaiKhoan() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: taiKhoanApi.tao, onSuccess: () => qc.invalidateQueries({ queryKey: KHOA }) })
}

export function useDoiVaiTro() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, vaiTro }: { id: number; vaiTro: 'NhanVien' | 'Admin' }) => taiKhoanApi.doiVaiTro(id, vaiTro),
    onSuccess: () => qc.invalidateQueries({ queryKey: KHOA }),
  })
}

export function useKhoaMoKhoa() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, khoa }: { id: number; khoa: boolean }) => (khoa ? taiKhoanApi.khoa(id) : taiKhoanApi.moKhoa(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: KHOA }),
  })
}
