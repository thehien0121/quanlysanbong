import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { useCauHinhCongKhai } from '@/hooks/useCauHinhCongKhai'
import type { KhungGioLich, SanTrongLich } from '@/types/lichSan'
import { dinhDangNgay, dinhDangTien } from '@/utils/dinhDang'

interface Props {
  mo: boolean
  san: SanTrongLich | undefined
  ngay: string
  khungs: KhungGioLich[]
  dangXuLy: boolean
  onXacNhan: (ghiChu: string) => void
  onDong: () => void
}

/** Modal xác nhận trước khi gửi đơn đặt sân (M04 → M05). */
export function ModalXacNhanDatSan({ mo, san, ngay, khungs, dangXuLy, onXacNhan, onDong }: Props) {
  const { data: ch } = useCauHinhCongKhai()
  const [ghiChu, setGhiChu] = useState('')
  const tong = (san?.giaThue ?? 0) * khungs.length

  return (
    <Modal
      mo={mo}
      onDong={onDong}
      tieuDe="Xác nhận đặt sân"
      chanTrang={
        <>
          <Button kieu="phu" onClick={onDong} disabled={dangXuLy}>
            Quay lại
          </Button>
          <Button onClick={() => onXacNhan(ghiChu.trim())} dangXuLy={dangXuLy}>
            Xác nhận đặt
          </Button>
        </>
      }
    >
      <dl className="space-y-1 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-600">Sân</dt>
          <dd className="font-semibold">
            {san?.tenSan} · {san?.loaiSan}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-600">Ngày</dt>
          <dd className="font-semibold tabular-nums">{dinhDangNgay(ngay)}</dd>
        </div>
      </dl>
      <ul className="my-3 divide-y divide-slate-100 rounded-lg ring-1 ring-slate-200">
        {khungs.map((k) => (
          <li key={k.id} className="flex justify-between px-3 py-2 text-sm tabular-nums">
            <span>
              {k.gioBatDau}–{k.gioKetThuc}
            </span>
            <span>{dinhDangTien(san?.giaThue ?? 0)}</span>
          </li>
        ))}
        <li className="flex justify-between bg-slate-50 px-3 py-2 font-bold tabular-nums">
          <span>Tổng cộng</span>
          <span className="text-brand-700">{dinhDangTien(tong)}</span>
        </li>
      </ul>
      <Textarea
        nhan="Ghi chú (không bắt buộc)"
        value={ghiChu}
        onChange={(e) => setGhiChu(e.target.value)}
        maxLength={255}
        doDai={ghiChu.length}
        rows={2}
      />
      <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-600">
        <li>Nhân viên sẽ xác nhận đơn và bạn nhận email thông báo.</li>
        <li>Được hủy đơn trước giờ đá ít nhất {ch?.soGioDuocHuy ?? 4} giờ.</li>
        <li>Bạn có thể chuyển khoản đặt cọc sau khi đặt (không bắt buộc).</li>
      </ul>
    </Modal>
  )
}
