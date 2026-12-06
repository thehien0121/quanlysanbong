import { useState } from 'react'
import { Button } from './Button'
import { Modal } from './Modal'
import { Textarea } from './Textarea'

interface Props {
  mo: boolean
  tieuDe: string
  noiDung: string
  nhanXacNhan?: string
  kieu?: 'chinh' | 'nguyHiem'
  dangXuLy?: boolean
  /** Bật ô nhập lý do (bắt buộc ≥ 3 ký tự) – dùng khi hủy / từ chối */
  yeuCauLyDo?: boolean
  onXacNhan: (lyDo: string) => void
  onDong: () => void
}

function NoiDung({
  noiDung,
  yeuCauLyDo,
  dangXuLy,
  kieu,
  nhanXacNhan,
  onXacNhan,
  onDong,
}: Omit<Props, 'mo' | 'tieuDe'>) {
  const [lyDo, setLyDo] = useState('')
  const [daBam, setDaBam] = useState(false)
  const loi = yeuCauLyDo && daBam && lyDo.trim().length < 3 ? 'Vui lòng nhập lý do (ít nhất 3 ký tự)' : undefined

  const xacNhan = () => {
    setDaBam(true)
    if (yeuCauLyDo && lyDo.trim().length < 3) return
    onXacNhan(lyDo.trim())
  }

  return (
    <>
      <p className="text-sm text-slate-700">{noiDung}</p>
      {yeuCauLyDo && (
        <Textarea
          className="mt-4"
          nhan="Lý do"
          maxLength={255}
          doDai={lyDo.length}
          value={lyDo}
          onChange={(e) => setLyDo(e.target.value)}
          loi={loi}
          autoFocus
        />
      )}
      <div className="mt-5 flex justify-end gap-2">
        <Button kieu="phu" onClick={onDong} disabled={dangXuLy}>
          Không
        </Button>
        <Button kieu={kieu} dangXuLy={dangXuLy} onClick={xacNhan}>
          {nhanXacNhan}
        </Button>
      </div>
    </>
  )
}

export function HopThoaiXacNhan({ mo, tieuDe, nhanXacNhan = 'Đồng ý', kieu = 'chinh', ...con }: Props) {
  return (
    <Modal mo={mo} onDong={con.onDong} tieuDe={tieuDe} kichCo="sm">
      <NoiDung {...con} kieu={kieu} nhanXacNhan={nhanXacNhan} />
    </Modal>
  )
}
