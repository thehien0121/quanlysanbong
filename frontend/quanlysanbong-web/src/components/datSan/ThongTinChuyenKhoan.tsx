import { NutSaoChep } from '@/components/ui/NutSaoChep'
import { useCauHinhCongKhai } from '@/hooks/useCauHinhCongKhai'

/** Khung "Chuyển khoản đặt cọc (không bắt buộc)": mỗi dòng có nút sao chép. */
export function ThongTinChuyenKhoan({ noiDung }: { noiDung: string }) {
  const { data: ch } = useCauHinhCongKhai()
  if (!ch) return null
  const dong = [
    { nhan: 'Ngân hàng', gia: ch.nganHang },
    { nhan: 'Số tài khoản', gia: ch.soTaiKhoan },
    { nhan: 'Chủ tài khoản', gia: ch.chuTaiKhoan },
    { nhan: 'Nội dung', gia: noiDung },
  ]
  return (
    <section className="rounded-xl bg-sky-50 p-5 ring-1 ring-sky-200" aria-labelledby="chuyen-khoan">
      <h2 id="chuyen-khoan" className="font-semibold text-sky-950">
        Chuyển khoản đặt cọc <span className="font-normal">(không bắt buộc)</span>
      </h2>
      <dl className="mt-3 space-y-2">
        {dong.map((d) => (
          <div key={d.nhan} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <dt className="text-xs text-sky-900">{d.nhan}</dt>
              <dd className="break-words font-semibold tabular-nums text-slate-900">{d.gia}</dd>
            </div>
            <NutSaoChep giaTri={d.gia} nhan={`Sao chép ${d.nhan.toLowerCase()}`} />
          </div>
        ))}
      </dl>
    </section>
  )
}
