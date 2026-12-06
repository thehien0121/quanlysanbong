import { createBrowserRouter, type RouteObject } from 'react-router'
import { CustomerLayout } from '@/layouts/CustomerLayout'
import { ChiTietDonCuaToi } from '@/pages/ChiTietDonCuaToi'
import { DatSanThanhCong } from '@/pages/DatSanThanhCong'
import { DonCuaToi } from '@/pages/DonCuaToi'
import { ChiTietSan } from '@/pages/ChiTietSan'
import { DanhSachSanKhach } from '@/pages/DanhSachSan'
import { LichTrong } from '@/pages/LichTrong'
import { DangKy } from '@/pages/DangKy'
import { DangNhap } from '@/pages/DangNhap'
import { DatLaiMatKhau } from '@/pages/DatLaiMatKhau'
import { HoSo } from '@/pages/HoSo'
import { QuenMatKhau } from '@/pages/QuenMatKhau'
import { KhongCoQuyen, KhongTimThay } from '@/pages/TrangLoi'
import { TrangChu } from '@/pages/TrangChu'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { VAI_TRO } from '@/types/api'

const routeNhanVien: RouteObject[] = [
  { path: 'lich-san', lazy: () => import('@/pages/admin/LichSanQuanLy').then((m) => ({ Component: m.LichSanQuanLy })) },
  { path: 'dat-san', lazy: () => import('@/pages/admin/DanhSachDon').then((m) => ({ Component: m.DanhSachDon })) },
  {
    path: 'dat-san/tao-moi',
    lazy: () => import('@/pages/admin/DatTaiQuay').then((m) => ({ Component: m.DatTaiQuay })),
  },
  { path: 'dat-san/:id', lazy: () => import('@/pages/admin/ChiTietDon').then((m) => ({ Component: m.ChiTietDon })) },
  {
    path: 'hoa-don',
    lazy: () => import('@/pages/admin/DanhSachHoaDon').then((m) => ({ Component: m.DanhSachHoaDon })),
  },
  {
    path: 'khach-hang',
    lazy: () => import('@/pages/admin/DanhSachKhachHang').then((m) => ({ Component: m.DanhSachKhachHang })),
  },
  {
    path: 'khach-hang/:id',
    lazy: () => import('@/pages/admin/ChiTietKhachHang').then((m) => ({ Component: m.ChiTietKhachHang })),
  },
]

const routeAdmin: RouteObject[] = [
  { path: 'thong-ke', lazy: () => import('@/pages/admin/ThongKe').then((m) => ({ Component: m.ThongKe })) },
  { path: 'san', lazy: () => import('@/pages/admin/DanhSachSan').then((m) => ({ Component: m.DanhSachSan })) },
  { path: 'san/tao-moi', lazy: () => import('@/pages/admin/FormSan').then((m) => ({ Component: m.FormSan })) },
  { path: 'san/:id', lazy: () => import('@/pages/admin/FormSan').then((m) => ({ Component: m.FormSan })) },
  { path: 'loai-san', lazy: () => import('@/pages/admin/LoaiSan').then((m) => ({ Component: m.TrangLoaiSan })) },
  { path: 'khung-gio', lazy: () => import('@/pages/admin/KhungGio').then((m) => ({ Component: m.TrangKhungGio })) },
  { path: 'tai-khoan', lazy: () => import('@/pages/admin/TaiKhoan').then((m) => ({ Component: m.TrangTaiKhoan })) },
  { path: 'cau-hinh', lazy: () => import('@/pages/admin/CauHinh').then((m) => ({ Component: m.TrangCauHinh })) },
]

export const router = createBrowserRouter([
  {
    element: <CustomerLayout />,
    children: [
      { path: '/', element: <TrangChu /> },
      { path: '/san', element: <DanhSachSanKhach /> },
      { path: '/san/:id', element: <ChiTietSan /> },
      { path: '/dat-san', element: <LichTrong /> },
      { path: '/dang-nhap', element: <DangNhap /> },
      { path: '/dang-ky', element: <DangKy /> },
      { path: '/quen-mat-khau', element: <QuenMatKhau /> },
      { path: '/dat-lai-mat-khau', element: <DatLaiMatKhau /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/tai-khoan', element: <HoSo /> },
          { path: '/tai-khoan/don-dat', element: <DonCuaToi /> },
          { path: '/tai-khoan/don-dat/:id', element: <ChiTietDonCuaToi /> },
          { path: '/dat-san/thanh-cong/:id', element: <DatSanThanhCong /> },
        ],
      },
      { path: '/403', element: <KhongCoQuyen /> },
      { path: '*', element: <KhongTimThay /> },
    ],
  },
  {
    path: '/admin',
    element: <ProtectedRoute vaiTro={[VAI_TRO.Admin, VAI_TRO.NhanVien]} />,
    children: [
      // Trang in hóa đơn: không có menu/sidebar để bản in chỉ còn hóa đơn
      { path: 'hoa-don/:id', lazy: () => import('@/pages/admin/InHoaDon').then((m) => ({ Component: m.InHoaDon })) },
      {
        lazy: () => import('@/layouts/AdminLayout').then((m) => ({ Component: m.AdminLayout })),
        children: [
          {
            index: true,
            lazy: () => import('@/pages/admin/BangDieuKhien').then((m) => ({ Component: m.BangDieuKhien })),
          },
          ...routeNhanVien,
          {
            element: <ProtectedRoute vaiTro={[VAI_TRO.Admin]} />,
            children: routeAdmin,
          },
        ],
      },
    ],
  },
])
