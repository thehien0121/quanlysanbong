import { ExternalLink, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { xacThucApi } from '@/api/xacThucApi'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/Button'
import { useThongKeHomNay } from '@/hooks/useThongKeHomNay'
import { NHOM_MENU_ADMIN } from '@/layouts/menuAdmin'
import { useAuthStore } from '@/stores/authStore'
import { NHAN_VAI_TRO } from '@/utils/trangThai'

const lopMuc = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
    isActive ? 'bg-brand-50 text-brand-900' : 'text-slate-700 hover:bg-slate-100'
  }`

export function AdminLayout() {
  const nguoiDung = useAuthStore((s) => s.nguoiDung)
  const vaiTroCuaToi = nguoiDung?.vaiTro ?? []
  const [moMenu, setMoMenu] = useState(false)
  const navigate = useNavigate()
  const { data: thongKe } = useThongKeHomNay()
  const soDonCho = thongKe?.soDonChoXacNhan ?? 0

  const dangXuat = async () => {
    await xacThucApi.dangXuat()
    navigate('/dang-nhap')
  }

  const thanhMenu = (
    <nav className="flex-1 space-y-5 overflow-y-auto p-3" aria-label="Menu quản lý">
      {NHOM_MENU_ADMIN.map((nhom) => {
        const muc = nhom.muc.filter((m) => m.vaiTro.some((v) => vaiTroCuaToi.includes(v)))
        if (muc.length === 0) return null
        return (
          <div key={nhom.tieuDe}>
            <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{nhom.tieuDe}</p>
            <div className="space-y-0.5">
              {muc.map((m) => (
                <NavLink
                  key={m.den}
                  to={m.den}
                  end={m.chiKhopChinhXac}
                  className={lopMuc}
                  onClick={() => setMoMenu(false)}
                >
                  <m.icon className="size-5 shrink-0" aria-hidden />
                  {m.nhan}
                  {m.den === '/admin/dat-san' && soDonCho > 0 && (
                    <span className="ml-auto rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold tabular-nums text-white">
                      {soDonCho}
                      <span className="sr-only"> đơn chờ xác nhận</span>
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        )
      })}
    </nav>
  )

  return (
    <div className="flex min-h-dvh">
      {/* Sidebar cố định (≥ lg) */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-4">
          <Logo den="/admin" />
        </div>
        {thanhMenu}
      </aside>

      {/* Drawer (< lg) */}
      {moMenu && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Đóng menu"
            className="absolute inset-0 bg-slate-900/50"
            onClick={() => setMoMenu(false)}
          />
          <aside className="relative flex h-full w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
              <Logo den="/admin" />
              <button
                type="button"
                aria-label="Đóng menu"
                onClick={() => setMoMenu(false)}
                className="flex size-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {thanhMenu}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 lg:px-6">
          <button
            type="button"
            aria-label="Mở menu"
            aria-expanded={moMenu}
            onClick={() => setMoMenu(true)}
            className="flex size-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="size-6" aria-hidden />
          </button>
          <Link to="/" className="hidden items-center gap-1.5 text-sm text-slate-600 hover:text-brand-800 lg:flex">
            <ExternalLink className="size-4" aria-hidden /> Về trang khách hàng
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-900">{nguoiDung?.hoTen}</p>
              <p className="text-xs text-slate-600">{vaiTroCuaToi.map((v) => NHAN_VAI_TRO[v] ?? v).join(', ')}</p>
            </div>
            <Button kieu="phu" kichCo="sm" icon={LogOut} onClick={dangXuat} aria-label="Đăng xuất">
              <span className="hidden sm:inline">Đăng xuất</span>
            </Button>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
