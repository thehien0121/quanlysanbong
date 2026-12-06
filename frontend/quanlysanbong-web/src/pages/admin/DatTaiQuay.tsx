import { format } from 'date-fns'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { FormDatTaiQuay } from '@/components/datSan/FormDatTaiQuay'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'

/** M24 – Đặt tại quầy (trang riêng). Có thể mở sẵn từ M04: ?ngay=&sanId=&khung=1,2 */
export function DatTaiQuay() {
  const [params] = useSearchParams()
  const [homNay] = useState(() => format(new Date(), 'yyyy-MM-dd'))
  const sanId = params.get('sanId') ? Number(params.get('sanId')) : undefined
  const chon = (params.get('khung') ?? '')
    .split(',')
    .map(Number)
    .filter((n) => n > 0 && sanId)
    .map((khungGioId) => ({ sanId: sanId!, khungGioId }))
  return (
    <div className="max-w-4xl">
      <TieuDeTrang tieuDe="Đặt sân tại quầy" moTa="Tạo đơn cho khách đến trực tiếp. Đơn được xác nhận ngay." />
      <FormDatTaiQuay homNay={homNay} khoiTao={{ ngay: params.get('ngay') ?? homNay, sanId, chon }} />
    </div>
  )
}
