import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { xacThucApi } from '@/api/xacThucApi'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'
import { VAI_TRO, type VaiTro } from '@/types/api'

interface MucMenu {
  den: string
  nhan: string
  vaiTro: VaiTro[]
}

// GĐ 4 sẽ bổ sung: Lịch sân, Đơn đặt sân, Khách hàng, Sân, Khung giờ, Tài khoản, Cấu hình, Thống kê
const menu: MucMenu[] = [{ den: '/admin', nhan: 'Bảng điều khiển', vaiTro: [VAI_TRO.Admin, VAI_TRO.NhanVien] }]

const lopMenu = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-100'
  }`

export function AdminLayout() {
  const nguoiDung = useAuthStore((s) => s.nguoiDung)
  const vaiTroCuaToi = nguoiDung?.vaiTro ?? []
  const navigate = useNavigate()

  const dangXuat = async () => {
    await xacThucApi.dangXuat()
    navigate('/dang-nhap')
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-4">
          <Logo den="/admin" />
        </div>
        <nav className="flex-1 space-y-1 p-3" aria-label="Menu quản lý">
          {menu
            .filter((m) => m.vaiTro.some((v) => vaiTroCuaToi.includes(v)))
            .map((m) => (
              <NavLink key={m.den} to={m.den} end className={lopMenu}>
                {m.nhan}
              </NavLink>
            ))}
        </nav>
        <div className="border-t border-slate-200 p-3">
          <Link to="/" className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
            ← Về trang khách hàng
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
          <div className="md:hidden">
            <Logo den="/admin" />
          </div>
          <p className="hidden text-sm text-slate-500 md:block">Khu vực quản lý</p>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-800">{nguoiDung?.hoTen}</p>
              <p className="text-xs text-slate-500">{vaiTroCuaToi.join(', ')}</p>
            </div>
            <Button kieu="phu" onClick={dangXuat}>
              Đăng xuất
            </Button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
