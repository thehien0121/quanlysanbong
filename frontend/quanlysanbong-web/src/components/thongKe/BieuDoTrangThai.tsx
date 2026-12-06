import { NHAN_DAT_SAN } from '@/utils/trangThai'
import type { TrangThaiDatSan } from '@/types/datSan'
import { KhungBieuDo } from './KhungBieuDo'

/** Màu đặc theo trạng thái (cùng bảng màu ngữ nghĩa với badge ở trangThai.ts). */
const MAU_TT: Record<TrangThaiDatSan, string> = {
  ChoXacNhan: '#d97706',
  DaXacNhan: '#2563eb',
  DaNhanSan: '#7c3aed',
  HoanThanh: '#16a34a',
  DaHuy: '#94a3b8',
  KhongDen: '#dc2626',
}

/** Thanh xếp chồng 100%: có chú thích kèm số lượng nên không chỉ dựa vào màu. */
export function BieuDoTrangThai({ du, dangTai }: { du?: Record<TrangThaiDatSan, number>; dangTai: boolean }) {
  const muc = (Object.keys(MAU_TT) as TrangThaiDatSan[]).map((t) => ({ t, so: du?.[t] ?? 0 }))
  const tong = muc.reduce((a, b) => a + b.so, 0)
  return (
    <KhungBieuDo tieuDe="Đơn theo trạng thái" dangTai={dangTai} rong={tong === 0}>
      <div
        className="flex h-8 gap-0.5 overflow-hidden rounded-lg"
        role="img"
        aria-label={`Cơ cấu ${tong} đơn theo trạng thái`}
      >
        {muc
          .filter((m) => m.so > 0)
          .map((m) => (
            <div
              key={m.t}
              style={{ width: `${(m.so / tong) * 100}%`, backgroundColor: MAU_TT[m.t] }}
              title={`${NHAN_DAT_SAN[m.t].nhan}: ${m.so}`}
            />
          ))}
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {muc.map((m) => (
          <li key={m.t} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-sm" style={{ backgroundColor: MAU_TT[m.t] }} aria-hidden />
              {NHAN_DAT_SAN[m.t].nhan}
            </span>
            <span className="font-semibold tabular-nums">
              {m.so} <span className="font-normal text-slate-600">({tong ? Math.round((m.so / tong) * 100) : 0}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </KhungBieuDo>
  )
}
