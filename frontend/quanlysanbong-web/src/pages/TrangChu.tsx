import { Link } from 'react-router'
import { useAuthStore } from '@/stores/authStore'
import { dinhDangTien } from '@/utils/dinhDang'

// Trang chủ tạm cho GĐ 3 – GĐ 4 sẽ lấy thông tin cơ sở, danh sách sân từ API
export function TrangChu() {
  const nguoiDung = useAuthStore((s) => s.nguoiDung)

  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-200">Sân bóng đá mini · Quận 9</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Đặt sân nhanh, xem lịch trống tức thì
          </h1>
          <p className="mt-4 max-w-xl text-brand-100">
            5 sân cỏ nhân tạo (sân 5 và sân 7), mở cửa từ 05:30 đến 22:00. Mỗi khung giờ 90 phút.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {nguoiDung ? (
              <span className="rounded-lg bg-white/10 px-4 py-2.5 text-sm">
                Xin chào {nguoiDung.hoTen}! Chức năng đặt sân sẽ có ở bản tiếp theo.
              </span>
            ) : (
              <>
                <Link to="/dang-ky" className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-brand-800 hover:bg-brand-50">
                  Tạo tài khoản
                </Link>
                <Link to="/dang-nhap" className="rounded-lg px-5 py-2.5 text-sm font-semibold ring-1 ring-white/40 hover:bg-white/10">
                  Đăng nhập
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:grid-cols-2">
        {[
          { ten: 'Sân 5 người', soSan: 3, gia: 300_000 },
          { ten: 'Sân 7 người', soSan: 2, gia: 500_000 },
        ].map((l) => (
          <div key={l.ten} className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">{l.ten}</h2>
            <p className="mt-1 text-sm text-slate-500">{l.soSan} sân</p>
            <p className="mt-4 text-2xl font-bold text-brand-700">
              {dinhDangTien(l.gia)} <span className="text-sm font-normal text-slate-500">/ 90 phút</span>
            </p>
          </div>
        ))}
      </section>
    </>
  )
}
