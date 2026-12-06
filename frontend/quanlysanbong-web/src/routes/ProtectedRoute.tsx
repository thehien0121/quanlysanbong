import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthStore } from '@/stores/authStore'
import type { VaiTro } from '@/types/api'

/**
 * Chặn route theo đăng nhập + vai trò. Chỉ để cải thiện trải nghiệm –
 * lớp bảo vệ thật nằm ở API ([Authorize(Roles = ...)]).
 */
export function ProtectedRoute({ vaiTro }: { vaiTro?: VaiTro[] }) {
  const nguoiDung = useAuthStore((s) => s.nguoiDung)
  const location = useLocation()

  if (!nguoiDung) {
    const quayLai = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/dang-nhap?quayLai=${quayLai}`} replace />
  }

  if (vaiTro && !vaiTro.some((v) => nguoiDung.vaiTro.includes(v))) {
    return <Navigate to="/403" replace />
  }

  return <Outlet />
}
