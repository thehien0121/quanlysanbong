import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { OTien } from '@/components/ui/OTien'
import { dinhDangTien } from '@/utils/dinhDang'

interface Props {
  mo: boolean
  maDon: string
  tongTien: number
  dangXuLy: boolean
  onXacNhan: (tienCoc: number) => void
  onDong: () => void
}

function Noi({ maDon, tongTien, dangXuLy, onXacNhan, onDong }: Omit<Props, 'mo'>) {
  const [coc, setCoc] = useState(0)
  const loi =
    coc > tongTien
      ? 'Tiền cọc không được lớn hơn tổng tiền'
      : coc % 1000 !== 0
        ? 'Tiền cọc phải là bội số của 1.000 đ'
        : undefined
  const goiY = [
    { nhan: 'Không cọc', gia: 0 },
    { nhan: '50%', gia: Math.round(tongTien / 2 / 1000) * 1000 },
    { nhan: '100%', gia: tongTien },
  ]
  return (
    <Modal
      mo
      onDong={onDong}
      tieuDe={`Xác nhận đơn ${maDon}`}
      kichCo="sm"
      chanTrang={
        <>
          <Button kieu="phu" onClick={onDong} disabled={dangXuLy}>
            Đóng
          </Button>
          <Button onClick={() => !loi && onXacNhan(coc)} dangXuLy={dangXuLy} disabled={!!loi}>
            Xác nhận đơn
          </Button>
        </>
      }
    >
      <p className="mb-3 text-sm text-slate-700">
        Tổng tiền đơn: <strong className="tabular-nums">{dinhDangTien(tongTien)}</strong>
      </p>
      <OTien nhan="Tiền cọc đã nhận" value={coc} onChange={setCoc} loi={loi} goiY="Nhập 0 nếu khách chưa chuyển cọc" />
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Gợi ý nhanh">
        {goiY.map((g) => (
          <button
            key={g.nhan}
            type="button"
            onClick={() => setCoc(g.gia)}
            className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand-600 max-sm:min-h-11 ${coc === g.gia ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'}`}
          >
            {g.nhan}
            {g.gia > 0 && ` · ${dinhDangTien(g.gia)}`}
          </button>
        ))}
      </div>
    </Modal>
  )
}

/** Hỏi tiền cọc khi xác nhận đơn (BR06). Mount lại mỗi lần mở để state về 0. */
export function ModalXacNhanCoc(props: Props) {
  return props.mo ? <Noi {...props} /> : null
}
