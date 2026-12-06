import { Link } from 'react-router'
import type { TrangThaiDatSan } from '@/types/datSan'

/** Màu ô đã đặt theo trạng thái đơn (lịch quản lý). */
const LOP_THEO_DON: Record<TrangThaiDatSan, string> = {
  ChoXacNhan: 'bg-amber-100 text-amber-900 hover:bg-amber-200',
  DaXacNhan: 'bg-blue-100 text-blue-900 hover:bg-blue-200',
  DaNhanSan: 'bg-violet-100 text-violet-900 hover:bg-violet-200',
  HoanThanh: 'bg-brand-100 text-brand-900 hover:bg-brand-200',
  DaHuy: 'bg-slate-200 text-slate-800',
  KhongDen: 'bg-red-100 text-red-900 hover:bg-red-200',
}

interface Props {
  datSanId: number
  maDon: string
  tenKhach: string
  trangThaiDon: TrangThaiDatSan
  gioBatDau: string
  tenSan: string
}

/** Ô đã đặt trong lịch quản lý: mã đơn + tên khách, bấm mở chi tiết đơn. */
export function OLichDon({ datSanId, maDon, tenKhach, trangThaiDon, gioBatDau, tenSan }: Props) {
  return (
    <Link
      to={`/admin/dat-san/${datSanId}`}
      title={`${maDon} · ${tenKhach}`}
      aria-label={`${tenSan} ${gioBatDau}: đơn ${maDon}, khách ${tenKhach}`}
      className={`flex h-12 min-w-28 flex-col justify-center rounded-md px-2 text-xs leading-tight focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-600 max-md:min-h-14 ${LOP_THEO_DON[trangThaiDon]}`}
    >
      <span className="font-semibold tabular-nums">{maDon.slice(-6)}</span>
      <span className="truncate">{tenKhach}</span>
    </Link>
  )
}
