import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { KhungGioLich, OChon, SanTrongLich } from '@/types/lichSan'
import { dinhDangNgay, dinhDangTien } from '@/utils/dinhDang'

interface Props {
  san: SanTrongLich | undefined
  ngay: string
  khungGio: KhungGioLich[]
  chon: OChon[]
  onBo: (o: OChon) => void
  /** Nút hành động (Tiếp tục đặt sân / Đặt tại quầy…) – do trang quyết định theo vai trò */
  hanhDong: (coChon: boolean) => ReactNode
}

export function TomTatDatSan({ san, ngay, khungGio, chon, onBo, hanhDong }: Props) {
  const dsKhung = chon
    .map((c) => khungGio.find((k) => k.id === c.khungGioId))
    .filter((k): k is KhungGioLich => !!k)
    .sort((a, b) => a.gioBatDau.localeCompare(b.gioBatDau))
  const tong = (san?.giaThue ?? 0) * dsKhung.length
  const rong = dsKhung.length === 0

  return (
    <aside
      aria-label="Tóm tắt đặt sân"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white p-3 shadow-[0_-4px_12px_rgba(15,23,42,0.08)] md:static md:rounded-xl md:border-0 md:p-5 md:shadow-sm md:ring-1 md:ring-slate-200"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          {rong ? (
            <p className="text-sm text-slate-600">Chọn các ô còn trống trên lịch để bắt đầu đặt sân.</p>
          ) : (
            <>
              <p className="text-sm font-semibold text-slate-900">
                {san?.tenSan} · {dinhDangNgay(ngay)}
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {dsKhung.map((k) => (
                  <li
                    key={k.id}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-100 py-1 pl-3 pr-1 text-sm font-semibold tabular-nums text-brand-900"
                  >
                    {k.gioBatDau}–{k.gioKetThuc}
                    <button
                      type="button"
                      onClick={() => onBo({ sanId: san?.id ?? 0, khungGioId: k.id })}
                      aria-label={`Bỏ khung ${k.gioBatDau}`}
                      className="flex size-6 cursor-pointer items-center justify-center rounded-full hover:bg-brand-200"
                    >
                      <X className="size-3.5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 md:justify-end">
          <div className="text-right">
            <p className="text-xs text-slate-600">Tổng tiền ({dsKhung.length} khung)</p>
            <p className="text-xl font-bold tabular-nums text-brand-700">{dinhDangTien(tong)}</p>
          </div>
          {hanhDong(!rong)}
        </div>
      </div>
    </aside>
  )
}
