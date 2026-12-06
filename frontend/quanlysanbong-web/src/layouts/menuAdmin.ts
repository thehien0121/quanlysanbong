import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  Clock,
  Goal,
  Layers,
  LayoutDashboard,
  Receipt,
  Settings,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { VAI_TRO, type VaiTro } from '@/types/api'

export interface MucMenuAdmin {
  den: string
  nhan: string
  icon: LucideIcon
  vaiTro: VaiTro[]
  /** Chỉ khớp đúng đường dẫn (dùng cho /admin) */
  chiKhopChinhXac?: boolean
}

const NV: VaiTro[] = [VAI_TRO.Admin, VAI_TRO.NhanVien]
const AD: VaiTro[] = [VAI_TRO.Admin]

export const NHOM_MENU_ADMIN: { tieuDe: string; muc: MucMenuAdmin[] }[] = [
  {
    tieuDe: 'Nghiệp vụ',
    muc: [
      { den: '/admin', nhan: 'Bảng điều khiển', icon: LayoutDashboard, vaiTro: NV, chiKhopChinhXac: true },
      { den: '/admin/lich-san', nhan: 'Lịch sân', icon: CalendarDays, vaiTro: NV },
      { den: '/admin/dat-san', nhan: 'Đơn đặt sân', icon: ClipboardList, vaiTro: NV },
      { den: '/admin/hoa-don', nhan: 'Hóa đơn', icon: Receipt, vaiTro: NV },
      { den: '/admin/khach-hang', nhan: 'Khách hàng', icon: Users, vaiTro: NV },
    ],
  },
  {
    tieuDe: 'Quản trị',
    muc: [
      { den: '/admin/thong-ke', nhan: 'Thống kê', icon: BarChart3, vaiTro: AD },
      { den: '/admin/san', nhan: 'Sân', icon: Goal, vaiTro: AD },
      { den: '/admin/loai-san', nhan: 'Loại sân', icon: Layers, vaiTro: AD },
      { den: '/admin/khung-gio', nhan: 'Khung giờ', icon: Clock, vaiTro: AD },
      { den: '/admin/tai-khoan', nhan: 'Tài khoản', icon: UserCog, vaiTro: AD },
      { den: '/admin/cau-hinh', nhan: 'Cấu hình', icon: Settings, vaiTro: AD },
    ],
  },
]
