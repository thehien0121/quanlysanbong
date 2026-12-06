import { Check } from 'lucide-react'
import { lopOTheoTrangThai } from './kieuO'

const MUC = [
  { lop: lopOTheoTrangThai.Trong, nhan: 'Còn trống', noiDung: null },
  { lop: lopOTheoTrangThai.DangChon, nhan: 'Đang chọn', noiDung: <Check className="size-3" aria-hidden /> },
  { lop: lopOTheoTrangThai.DaDat, nhan: 'Đã đặt', noiDung: null },
  { lop: lopOTheoTrangThai.DaQua, nhan: 'Đã qua giờ', noiDung: null },
  { lop: lopOTheoTrangThai.BaoTri, nhan: 'Bảo trì', noiDung: null },
]

export function ChuThichLich() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-700" aria-label="Chú thích màu">
      {MUC.map((m) => (
        <li key={m.nhan} className="flex items-center gap-2">
          <span className={`flex size-5 items-center justify-center rounded ${m.lop}`}>{m.noiDung}</span>
          {m.nhan}
        </li>
      ))}
    </ul>
  )
}
