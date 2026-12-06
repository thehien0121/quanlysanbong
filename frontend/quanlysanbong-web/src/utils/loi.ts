import { isAxiosError } from 'axios'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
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

/**
 * Gán lỗi validate (400) của API vào từng ô của React Hook Form.
 * Trả về true nếu có ít nhất một lỗi được gán (khi đó không cần toast).
 */
export function gamLoiVaoForm<T extends FieldValues>(loi: unknown, setError: UseFormSetError<T>): boolean {
  if (!isAxiosError<ProblemDetails>(loi) || !loi.response?.data?.errors) return false
  let coLoi = false
  for (const [truong, thongBao] of Object.entries(loi.response.data.errors)) {
    const ten = (truong.charAt(0).toLowerCase() + truong.slice(1)) as Path<T>
    setError(ten, { type: 'server', message: thongBao.join('. ') })
    coLoi = true
  }
  return coLoi
}

/** Mã trạng thái HTTP của lỗi axios (undefined nếu không phải lỗi HTTP). */
export function maTrangThaiLoi(loi: unknown): number | undefined {
  return isAxiosError(loi) ? loi.response?.status : undefined
}
