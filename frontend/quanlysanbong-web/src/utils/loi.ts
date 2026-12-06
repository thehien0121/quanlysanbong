import { isAxiosError } from 'axios'
import type { ProblemDetails } from '@/types/api'

/** Lấy thông báo lỗi tiếng Việt từ ProblemDetails của API (hoặc lỗi mạng). */
export function layThongBaoLoi(loi: unknown, macDinh = 'Đã có lỗi xảy ra, vui lòng thử lại'): string {
  if (isAxiosError<ProblemDetails>(loi)) {
    if (!loi.response) return 'Không kết nối được máy chủ. Kiểm tra mạng hoặc thử lại sau'
    const pd = loi.response.data
    const chiTiet = pd?.errors ? Object.values(pd.errors).flat() : []
    if (chiTiet.length > 0) return chiTiet.join('. ')
    if (pd?.title) return pd.title
  }
  return macDinh
}
