import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'

interface Props {
  trang: number
  kichThuoc: number
  tongSo: number
  onDoiTrang: (trang: number) => void
}

/** Dãy số trang rút gọn: 1 … 4 5 [6] 7 8 … 20 */
function danhSachTrang(hienTai: number, tong: number): (number | '…')[] {
  if (tong <= 7) return Array.from({ length: tong }, (_, i) => i + 1)
  const ketQua: (number | '…')[] = [1]
  const dau = Math.max(2, hienTai - 1)
  const cuoi = Math.min(tong - 1, hienTai + 1)
  if (dau > 2) ketQua.push('…')
  for (let i = dau; i <= cuoi; i++) ketQua.push(i)
  if (cuoi < tong - 1) ketQua.push('…')
  ketQua.push(tong)
  return ketQua
}

export function PhanTrang({ trang, kichThuoc, tongSo, onDoiTrang }: Props) {
  const tongTrang = Math.max(1, Math.ceil(tongSo / kichThuoc))
  if (tongSo === 0) return null
  const tu = (trang - 1) * kichThuoc + 1
  const den = Math.min(trang * kichThuoc, tongSo)

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 px-1 pt-4" aria-label="Phân trang">
      <p className="text-sm text-slate-600">
        Hiển thị{' '}
        <span className="font-medium tabular-nums">
          {tu}–{den}
        </span>{' '}
        / <span className="font-medium tabular-nums">{tongSo}</span>
      </p>
      <div className="flex items-center gap-1">
        <Button
          kieu="phu"
          kichCo="sm"
          aria-label="Trang trước"
          disabled={trang <= 1}
          onClick={() => onDoiTrang(trang - 1)}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        {danhSachTrang(trang, tongTrang).map((t, i) =>
          t === '…' ? (
            <span key={`d${i}`} className="px-1 text-slate-500" aria-hidden>
              …
            </span>
          ) : (
            <Button
              key={t}
              kieu={t === trang ? 'chinh' : 'trong'}
              kichCo="sm"
              aria-current={t === trang ? 'page' : undefined}
              className="min-w-9 tabular-nums"
              onClick={() => onDoiTrang(t)}
            >
              {t}
            </Button>
          ),
        )}
        <Button
          kieu="phu"
          kichCo="sm"
          aria-label="Trang sau"
          disabled={trang >= tongTrang}
          onClick={() => onDoiTrang(trang + 1)}
        >
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </nav>
  )
}
