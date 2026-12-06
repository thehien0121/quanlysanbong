import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { xacThucApi } from '@/api/xacThucApi'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'
import { VAI_TRO } from '@/types/api'

const NAM_HIEN_TAI = new Date().getFullYear()

const lopMenu =({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'text-brand-700' : 'text-slate-600 hover:text-brand-700'}`

export function CustomerLayout() {
  const nguoiDung = useAuthStore((s) => s.nguoiDung)
  const laNhanVien = useAuthStore((s) => s.coVaiTro(VAI_TRO.Admin, VAI_TRO.NhanVien))
  const navigate = useNavigate()

  const dangXuat = async () => {
    await xacThucApi.dangXuat()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo />
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Menu chính">
            <NavLink to="/" end className={lopMenu}>
              Trang chủ
            </NavLink>
          </nav>
          <div className="flex items-center gap-2">
            {nguoiDung ? (
              <>
                {laNhanVien && (
                  <Link to="/admin" className="text-sm font-medium text-brand-700 hover:underline">
                    Trang quản lý
                  </Link>
                )}
                <span className="hidden text-sm text-slate-600 md:inline">Xin chào, {nguoiDung.hoTen}</span>
                <Button kieu="phu" onClick={dangXuat}>
                  Đăng xuất
                </Button>
              </>
            ) : (
              <>
                <Link to="/dang-nhap" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                  Đăng nhập
                </Link>
                <Link
                  to="/dang-ky"
                  className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:justify-between">
          <p>© {NAM_HIEN_TAI} Sân bóng TH · 111 Xa lộ Hà Nội, Quận 9, TP.HCM</p>
          <p>Hotline: 0909 111 222</p>
        </div>
      </footer>
    </div>
  )
}
