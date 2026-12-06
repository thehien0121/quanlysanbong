import { Check } from 'lucide-react'
import type { TrangThaiO } from '@/types/lichSan'
import { lopOTheoTrangThai } from './kieuO'

const NHAN_TRANG_THAI: Record<TrangThaiO, string> = {
  Trong: 'còn trống',
  DaDat: 'đã đặt',
  DaQua: 'đã qua giờ',
  BaoTri: 'bảo trì',
}

interface Props {
  trangThai: TrangThaiO
  dangChon: boolean
  gioBatDau: string
  gioKetThuc: string
  tenSan: string
  onBam?: () => void
  /** Dạng nút lớn trên điện thoại (hiện chữ giờ) */
  chiTiet?: boolean
}

export function OLich({ trangThai, dangChon, gioBatDau, gioKetThuc, tenSan, onBam, chiTiet }: Props) {
  const chonDuoc = trangThai === 'Trong'
  const lop = dangChon ? lopOTheoTrangThai.DangChon : lopOTheoTrangThai[trangThai]
  const chu =
    dangChon || chonDuoc ? gioBatDau : trangThai === 'DaDat' ? 'Đã đặt' : trangThai === 'BaoTri' ? 'Bảo trì' : gioBatDau
  return (
    <button
      type="button"
      disabled={!chonDuoc}
      onClick={onBam}
      aria-pressed={chonDuoc ? dangChon : undefined}
      aria-label={`${tenSan}, ${gioBatDau} đến ${gioKetThuc}, ${dangChon ? 'đang chọn' : NHAN_TRANG_THAI[trangThai]}`}
      className={`flex w-full items-center justify-center gap-1 rounded-md text-xs font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600 disabled:cursor-not-allowed ${chonDuoc ? 'cursor-pointer' : ''} ${chiTiet ? 'min-h-11 text-sm' : 'h-9 min-w-16'} ${lop}`}
    >
      {dangChon && <Check className="size-3.5" aria-hidden />}
      {chu}
    </button>
  )
}
