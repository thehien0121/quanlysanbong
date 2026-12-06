import { dinhDangNgayGio } from '@/utils/dinhDang'
import type { DatSanChiTiet } from '@/types/datSan'

interface Moc {
  nhan: string
  luc: string
  boi?: string | null
  ghiChu?: string | null
  mau: string
}

/** Dòng thời gian của đơn: đặt → xác nhận → nhận sân → thanh toán / hủy. */
export function DongThoiGianDon({ don }: { don: DatSanChiTiet }) {
  const moc: Moc[] = [{ nhan: 'Đặt sân', luc: don.ngayTao, boi: don.nguoiTao, mau: 'bg-slate-400' }]
  if (don.thoiGianXacNhan)
    moc.push({ nhan: 'Xác nhận đơn', luc: don.thoiGianXacNhan, boi: don.nguoiXacNhan, mau: 'bg-blue-600' })
  if (don.thoiGianNhanSan) moc.push({ nhan: 'Nhận sân', luc: don.thoiGianNhanSan, mau: 'bg-violet-600' })
  if (don.hoaDon)
    moc.push({ nhan: `Thanh toán (${don.hoaDon.maHoaDon})`, luc: don.hoaDon.ngayLap, mau: 'bg-brand-600' })
  if (don.thoiGianHuy) {
    moc.push({
      nhan: don.trangThai === 'KhongDen' ? 'Ghi nhận không đến' : 'Hủy đơn',
      luc: don.thoiGianHuy,
      boi: don.nguoiHuy,
      ghiChu: don.lyDoHuy ? `Lý do: ${don.lyDoHuy}` : null,
      mau: 'bg-red-600',
    })
  }
  return (
    <ol className="relative ml-2 space-y-5 border-l border-slate-200 pl-6" aria-label="Dòng thời gian của đơn">
      {moc.map((m) => (
        <li key={m.nhan + m.luc} className="relative">
          <span
            className={`absolute -left-[31px] top-1.5 size-3 rounded-full ring-4 ring-white ${m.mau}`}
            aria-hidden
          />
          <p className="font-semibold text-slate-900">{m.nhan}</p>
          <p className="text-sm tabular-nums text-slate-600">
            {dinhDangNgayGio(m.luc)}
            {m.boi && <> · {m.boi}</>}
          </p>
          {m.ghiChu && <p className="mt-1 text-sm text-slate-700">{m.ghiChu}</p>}
        </li>
      ))}
    </ol>
  )
}
