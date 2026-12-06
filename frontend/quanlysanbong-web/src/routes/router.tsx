import { createBrowserRouter } from 'react-router'
import { AdminLayout } from '@/layouts/AdminLayout'
import { CustomerLayout } from '@/layouts/CustomerLayout'
import { BangDieuKhien } from '@/pages/admin/BangDieuKhien'
import { DangKy } from '@/pages/DangKy'
import { DangNhap } from '@/pages/DangNhap'
import { KhongCoQuyen, KhongTimThay } from '@/pages/TrangLoi'
import { TrangChu } from '@/pages/TrangChu'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { VAI_TRO } from '@/types/api'

export const router = createBrowserRouter([
  {
    element: <CustomerLayout />,
    children: [
      { path: '/', element: <TrangChu /> },
      { path: '/dang-nhap', element: <DangNhap /> },
      { path: '/dang-ky', element: <DangKy /> },
      { path: '/403', element: <KhongCoQuyen /> },
      { path: '*', element: <KhongTimThay /> },
    ],
  },
  {
    path: '/admin',
    element: <ProtectedRoute vaiTro={[VAI_TRO.Admin, VAI_TRO.NhanVien]} />,
    children: [
      {
        element: <AdminLayout />,
        children: [{ index: true, element: <BangDieuKhien /> }],
      },
    ],
  },
])
