import { CalendarCheck, CalendarDays, Clock, Mail, MapPin, MousePointerClick, Phone, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import { TheSan } from '@/components/san/TheSan'
import { ODangTai } from '@/components/ui/ODangTai'
import { useCauHinhCongKhai } from '@/hooks/useCauHinhCongKhai'
import { useDanhSachSanCongKhai } from '@/hooks/useSanCongKhai'

const BUOC = [
  {
    icon: CalendarDays,
    tieuDe: 'Chọn ngày & khung giờ',
    moTa: 'Xem lịch trống theo ngày, bấm vào các khung 90 phút còn trống.',
  },
  {
    icon: MousePointerClick,
    tieuDe: 'Gửi yêu cầu đặt sân',
    moTa: 'Điền thông tin liên hệ, xác nhận đơn. Đơn ở trạng thái chờ duyệt.',
  },
  {
    icon: CalendarCheck,
    tieuDe: 'Nhân viên xác nhận',
    moTa: 'Bạn nhận email khi đơn được duyệt, đến sân đúng giờ để nhận sân.',
  },
]

const lopNutChinh =
  'inline-flex cursor-pointer items-center justify-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-brand-800 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
const lopNutPhu =
  'inline-flex cursor-pointer items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

/** M01 – Trang chủ (dữ liệu thật từ API). */
export function TrangChu() {
  const { data: cauHinh } = useCauHinhCongKhai()
  const { data: san, isLoading } = useDanhSachSanCongKhai()
  const gioMo = cauHinh?.gioMoCua ?? '05:30'
  const gioDong = cauHinh?.gioDongCua ?? '22:00'

  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-200">
            {cauHinh?.tenCoSo ?? 'Sân bóng đá mini'}
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Đặt sân nhanh, xem lịch trống tức thì
          </h1>
          <p className="mt-4 max-w-xl text-brand-100">
            Sân cỏ nhân tạo, mở cửa từ {gioMo} đến {gioDong}. Mỗi khung giờ 90 phút.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/dat-san" className={lopNutChinh}>
              Đặt sân ngay
            </Link>
            <Link to="/san" className={lopNutPhu}>
              Xem sân
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="san-noi-bat">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 id="san-noi-bat" className="text-2xl font-bold text-slate-900">
            Sân nổi bật
          </h2>
          <Link to="/san" className="text-sm font-semibold text-brand-700 hover:underline">
            Xem tất cả
          </Link>
        </div>
        {isLoading ? (
          <ODangTai />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {san?.slice(0, 4).map((s) => (
              <TheSan key={s.id} san={s} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white py-12" aria-labelledby="dat-san-3-buoc">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="dat-san-3-buoc" className="mb-8 text-2xl font-bold text-slate-900">
            Đặt sân chỉ 3 bước
          </h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {BUOC.map((b, i) => (
              <li key={b.tieuDe} className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-800">
                  <b.icon className="size-6" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold text-slate-900">
                    {i + 1}. {b.tieuDe}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{b.moTa}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
            <ShieldCheck className="size-5 text-brand-600" aria-hidden /> Giờ mở cửa &amp; quy định
          </h2>
          <ul className="space-y-2 text-sm text-slate-700">
            <li className="flex gap-2">
              <Clock className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden /> Mở cửa {gioMo} – {gioDong} mỗi
              ngày
            </li>
            <li>
              Đặt trước tối đa {cauHinh?.soNgayDatTruocToiDa ?? 14} ngày; tối đa {cauHinh?.soDonChoToiDa ?? 3} đơn chờ
              xác nhận cùng lúc.
            </li>
            <li>Được hủy đơn trước giờ đá ít nhất {cauHinh?.soGioDuocHuy ?? 4} giờ.</li>
            <li>Đơn chưa được xác nhận khi đến giờ bắt đầu sẽ tự động hủy.</li>
          </ul>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Liên hệ</h2>
          <ul className="space-y-2 text-sm text-slate-700">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden /> {cauHinh?.diaChi}
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden /> {cauHinh?.emailLienHe}
            </li>
          </ul>
          {cauHinh?.soDienThoai && (
            <a
              href={`tel:${cauHinh.soDienThoai}`}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              <Phone className="size-4" aria-hidden /> Gọi {cauHinh.soDienThoai}
            </a>
          )}
        </div>
      </section>
    </>
  )
}
