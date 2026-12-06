import { Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { Logo } from '@/components/Logo'
import { MenuTaiKhoan } from '@/layouts/MenuTaiKhoan'
import { useCauHinhCongKhai } from '@/hooks/useCauHinhCongKhai'
import { useAuthStore } from '@/stores/authStore'

const NAM_HIEN_TAI = new Date().getFullYear()

const lopMenu = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'text-brand-800' : 'text-slate-700 hover:text-brand-800'}`

const lopMenuDi = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-3 text-base font-medium ${isActive ? 'bg-brand-50 text-brand-900' : 'text-slate-700 hover:bg-slate-50'}`

const LIEN_KET = [
  { den: '/', nhan: 'Trang chủ', end: true },
  { den: '/san', nhan: 'Sân bóng', end: false },
  { den: '/dat-san', nhan: 'Đặt sân', end: false },
]

export function CustomerLayout() {
  const nguoiDung = useAuthStore((s) => s.nguoiDung)
  const { data: cauHinh } = useCauHinhCongKhai()
  const [moMenu, setMoMenu] = useState(false)

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo ten={cauHinh?.tenCoSo} />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Menu chính">
            {LIEN_KET.map((l) => (
              <NavLink key={l.den} to={l.den} end={l.end} className={lopMenu}>
                {l.nhan}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            {nguoiDung ? (
              <MenuTaiKhoan />
            ) : (
              <>
                <Link
                  to="/dang-nhap"
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/dang-ky"
                  className="hidden min-h-11 items-center rounded-lg bg-brand-600 px-3 text-sm font-semibold text-white hover:bg-brand-700 sm:flex"
                >
                  Đăng ký
                </Link>
              </>
            )}
            <button
              type="button"
              aria-label={moMenu ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={moMenu}
              onClick={() => setMoMenu((v) => !v)}
              className="flex size-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden"
            >
              {moMenu ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
            </button>
          </div>
        </div>
        {moMenu && (
          <nav className="border-t border-slate-100 px-4 py-2 md:hidden" aria-label="Menu chính (điện thoại)">
            {LIEN_KET.map((l) => (
              <NavLink key={l.den} to={l.den} end={l.end} className={lopMenuDi} onClick={() => setMoMenu(false)}>
                {l.nhan}
              </NavLink>
            ))}
            {!nguoiDung && (
              <NavLink to="/dang-ky" className={lopMenuDi} onClick={() => setMoMenu(false)}>
                Đăng ký
              </NavLink>
            )}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-base font-bold text-brand-900">{cauHinh?.tenCoSo ?? 'Sân bóng TH'}</p>
            <p className="mt-1">Đặt sân bóng đá mini nhanh chóng, xem lịch trống tức thì.</p>
          </div>
          <ul className="space-y-2">
            {cauHinh?.diaChi && (
              <li className="flex gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> {cauHinh.diaChi}
              </li>
            )}
            {cauHinh?.soDienThoai && (
              <li className="flex gap-2">
                <Phone className="mt-0.5 size-4 shrink-0" aria-hidden />
                <a href={`tel:${cauHinh.soDienThoai}`} className="hover:text-brand-800">
                  {cauHinh.soDienThoai}
                </a>
              </li>
            )}
            {cauHinh?.emailLienHe && (
              <li className="flex gap-2">
                <Mail className="mt-0.5 size-4 shrink-0" aria-hidden />
                <a href={`mailto:${cauHinh.emailLienHe}`} className="hover:text-brand-800">
                  {cauHinh.emailLienHe}
                </a>
              </li>
            )}
          </ul>
          <ul className="space-y-2">
            {cauHinh && (
              <li className="flex gap-2">
                <Clock className="mt-0.5 size-4 shrink-0" aria-hidden /> Mở cửa {cauHinh.gioMoCua} –{' '}
                {cauHinh.gioDongCua} hằng ngày
              </li>
            )}
          </ul>
        </div>
        <p className="border-t border-slate-100 py-3 text-center text-xs text-slate-500">
          © {NAM_HIEN_TAI} {cauHinh?.tenCoSo ?? 'Sân bóng TH'}
        </p>
      </footer>
    </div>
  )
}
