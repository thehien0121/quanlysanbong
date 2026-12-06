import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { quanLyDatSanApi } from '@/api/quanLyDatSanApi'
import type { LocDonQuanLy, TaoDatTaiQuayRequest, ThaoTacDon } from '@/types/datSan'

export function useLichQuanLy(ngay: string, loaiSanId?: number) {
  return useQuery({
    queryKey: ['lich-san-quan-ly', ngay, loaiSanId ?? 'tat-ca'],
    queryFn: () => quanLyDatSanApi.lich(ngay, loaiSanId),
    refetchInterval: 60_000,
    placeholderData: keepPreviousData,
  })
}

export function useDanhSachDon(loc: LocDonQuanLy, lamMoi = false) {
  return useQuery({
    queryKey: ['dat-san', 'ds', loc],
    queryFn: () => quanLyDatSanApi.danhSach(loc),
    placeholderData: keepPreviousData,
    refetchInterval: lamMoi ? 60_000 : false,
  })
}

export function useChiTietDon(id: number) {
  return useQuery({
    queryKey: ['dat-san', 'chi-tiet', id],
    queryFn: () => quanLyDatSanApi.chiTiet(id),
    enabled: Number.isFinite(id),
  })
}

function useLamMoiSauThaoTac() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ['dat-san'] }),
      qc.invalidateQueries({ queryKey: ['lich-san-quan-ly'] }),
      qc.invalidateQueries({ queryKey: ['lich-san'] }),
      qc.invalidateQueries({ queryKey: ['thong-ke'] }),
    ])
}

export interface YeuCauThaoTac {
  loai: Exclude<ThaoTacDon, 'ThanhToan'>
  tienCoc?: number
  lyDo?: string
}

/** Một hook cho cả 5 thao tác: xác nhận / từ chối / nhận sân / không đến / hủy. */
export function useThaoTacDon(id: number) {
  const qc = useQueryClient()
  const lamMoi = useLamMoiSauThaoTac()
  return useMutation({
    mutationFn: ({ loai, tienCoc, lyDo }: YeuCauThaoTac) => {
      switch (loai) {
        case 'XacNhan':
          return quanLyDatSanApi.xacNhan(id, tienCoc ?? 0)
        case 'TuChoi':
          return quanLyDatSanApi.tuChoi(id, lyDo ?? '')
        case 'NhanSan':
          return quanLyDatSanApi.nhanSan(id)
        case 'KhongDen':
          return quanLyDatSanApi.khongDen(id)
        case 'Huy':
          return quanLyDatSanApi.huy(id, lyDo ?? '')
      }
    },
    onSuccess: (don) => {
      qc.setQueryData(['dat-san', 'chi-tiet', id], don)
      return lamMoi()
    },
    // 409/400 (đơn vừa được xử lý): tải lại để nút khớp trạng thái thật
    onError: () => lamMoi(),
  })
}

export function useTaoDonTaiQuay() {
  const lamMoi = useLamMoiSauThaoTac()
  return useMutation({
    mutationFn: (d: TaoDatTaiQuayRequest) => quanLyDatSanApi.taoTaiQuay(d),
    onSettled: () => lamMoi(),
  })
}
