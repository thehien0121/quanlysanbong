import { Banknote, Landmark } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { useCauHinhCongKhai } from '@/hooks/useCauHinhCongKhai'
import type { HinhThucThanhToan } from '@/types/datSan'
import { dinhDangTien } from '@/utils/dinhDang'

interface Props {
  mo: boolean
  maDon: string
  tongTien: number
  tienCoc: number
  dangXuLy: boolean
  onXacNhan: (hinhThuc: HinhThucThanhToan, ghiChu: string) => void
  onDong: () => void
}

function Noi({ maDon, tongTien, tienCoc, dangXuLy, onXacNhan, onDong }: Omit<Props, 'mo'>) {
  const { data: ch } = useCauHinhCongKhai()
  const [hinhThuc, setHinhThuc] = useState<HinhThucThanhToan>('TienMat')
  const [ghiChu, setGhiChu] = useState('')
  const lua = [
    { gia: 'TienMat' as const, nhan: 'Tiền mặt', icon: Banknote },
    { gia: 'ChuyenKhoan' as const, nhan: 'Chuyển khoản', icon: Landmark },
  ]
  return (
    <Modal
      mo
      onDong={onDong}
      tieuDe={`Thanh toán đơn ${maDon}`}
      kichCo="sm"
      chanTrang={
        <>
          <Button kieu="phu" onClick={onDong} disabled={dangXuLy}>
            Đóng
          </Button>
          <Button onClick={() => onXacNhan(hinhThuc, ghiChu.trim())} dangXuLy={dangXuLy}>
            Xác nhận thanh toán
          </Button>
        </>
      }
    >
      <dl className="space-y-1 text-sm tabular-nums">
        <div className="flex justify-between">
          <dt className="text-slate-600">Tổng tiền</dt>
          <dd>{dinhDangTien(tongTien)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-600">Đã đặt cọc</dt>
          <dd>−{dinhDangTien(tienCoc)}</dd>
        </div>
      </dl>
      <div className="my-3 rounded-xl bg-brand-50 p-4 text-center ring-1 ring-brand-200">
        <p className="text-sm text-brand-900">Còn phải trả</p>
        <p className="text-3xl font-bold tabular-nums text-brand-800">{dinhDangTien(tongTien - tienCoc)}</p>
      </div>
      <div role="radiogroup" aria-label="Hình thức thanh toán" className="grid grid-cols-2 gap-3">
        {lua.map((l) => (
          <button
            key={l.gia}
            type="button"
            role="radio"
            aria-checked={hinhThuc === l.gia}
            onClick={() => setHinhThuc(l.gia)}
            className={`flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${hinhThuc === l.gia ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'}`}
          >
            <l.icon className="size-5" aria-hidden />
            {l.nhan}
          </button>
        ))}
      </div>
      {hinhThuc === 'ChuyenKhoan' && ch && (
        <p className="mt-3 rounded-lg bg-sky-50 p-3 text-sm text-sky-950 ring-1 ring-sky-200">
          {ch.nganHang} · STK <strong className="tabular-nums">{ch.soTaiKhoan}</strong>
          <br />
          {ch.chuTaiKhoan}
        </p>
      )}
      <Textarea
        className="mt-3"
        nhan="Ghi chú (không bắt buộc)"
        value={ghiChu}
        onChange={(e) => setGhiChu(e.target.value)}
        maxLength={255}
        doDai={ghiChu.length}
        rows={2}
      />
    </Modal>
  )
}

/** Modal thanh toán: mount lại mỗi lần mở để state về mặc định. */
export function ModalThanhToan(props: Props) {
  return props.mo ? <Noi {...props} /> : null
}
