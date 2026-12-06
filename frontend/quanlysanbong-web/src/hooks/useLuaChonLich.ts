import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import type { OChon } from '@/types/lichSan'

export const TOI_DA_KHUNG = 6

/** Quản lý các ô được chọn: cùng một sân, tối đa 6 khung (BR15). */
export function useLuaChonLich(khoiTao: OChon[] = []) {
  const [chon, setChon] = useState<OChon[]>(khoiTao)

  const bam = useCallback((o: OChon) => {
    setChon((cu) => {
      if (cu.some((x) => x.sanId === o.sanId && x.khungGioId === o.khungGioId))
        return cu.filter((x) => !(x.sanId === o.sanId && x.khungGioId === o.khungGioId))
      if (cu.length > 0 && cu[0].sanId !== o.sanId) {
        toast.info('Mỗi đơn chỉ đặt một sân – đã chuyển sang sân mới')
        return [o]
      }
      if (cu.length >= TOI_DA_KHUNG) {
        toast.warning(`Mỗi đơn chỉ đặt tối đa ${TOI_DA_KHUNG} khung giờ`)
        return cu
      }
      return [...cu, o]
    })
  }, [])

  const bo = useCallback(
    (o: OChon) => setChon((cu) => cu.filter((x) => !(x.sanId === o.sanId && x.khungGioId === o.khungGioId))),
    [],
  )
  const giu = useCallback(
    (hopLe: (o: OChon) => boolean) => setChon((cu) => (cu.every(hopLe) ? cu : cu.filter(hopLe))),
    [],
  )
  const xoaHet = useCallback(() => setChon([]), [])

  return { chon, bam, bo, giu, xoaHet }
}
