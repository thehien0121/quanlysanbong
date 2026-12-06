import { ChevronDown, ClipboardList, LayoutDashboard, LogOut, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { xacThucApi } from '@/api/xacThucApi'
import { useAuthStore } from '@/stores/authStore'
import { VAI_TRO } from '@/types/api'

const lopMuc =
  'flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 focus-visible:bg-slate-50'

/** Menu thả xuống của người dùng đã đăng nhập (trang khách). */
export function MenuTaiKhoan() {
  const nguoiDung = useAuthStore((s) => s.nguoiDung)
  const laNhanVien = useAuthStore((s) => s.coVaiTro(VAI_TRO.Admin, VAI_TRO.NhanVien))
  const [mo, setMo] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!mo) return
    const dongKhiBamNgoai = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMo(false)
    }
    const dongKhiEsc = (e: KeyboardEvent) => e.key === 'Escape' && setMo(false)
    document.addEventListener('mousedown', dongKhiBamNgoai)
    document.addEventListener('keydown', dongKhiEsc)
    return () => {
      document.removeEventListener('mousedown', dongKhiBamNgoai)
      document.removeEventListener('keydown', dongKhiEsc)
    }
  }, [mo])

  if (!nguoiDung) return null

  const dangXuat = async () => {
    setMo(false)
    await xacThucApi.dangXuat()
    navigate('/')
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={mo}
        onClick={() => setMo((v) => !v)}
        className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-brand-100 text-brand-900">
          {nguoiDung.hoTen.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-32 truncate md:inline">{nguoiDung.hoTen}</span>
        <ChevronDown className="size-4" aria-hidden />
      </button>
      {mo && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1 w-56 overflow-hidden rounded-xl bg-white py-1 shadow-lg ring-1 ring-slate-200"
        >
          <Link role="menuitem" to="/tai-khoan" className={lopMuc} onClick={() => setMo(false)}>
            <User className="size-4" aria-hidden /> Hồ sơ cá nhân
          </Link>
          <Link role="menuitem" to="/tai-khoan/don-dat" className={lopMuc} onClick={() => setMo(false)}>
            <ClipboardList className="size-4" aria-hidden /> Đơn của tôi
          </Link>
          {laNhanVien && (
            <Link role="menuitem" to="/admin" className={lopMuc} onClick={() => setMo(false)}>
              <LayoutDashboard className="size-4" aria-hidden /> Trang quản lý
            </Link>
          )}
          <button type="button" role="menuitem" className={`${lopMuc} border-t border-slate-100`} onClick={dangXuat}>
            <LogOut className="size-4" aria-hidden /> Đăng xuất
          </button>
        </div>
      )}
    </div>
  )
}
