import { create } from 'zustand'
import type { DangNhapResponse, NguoiDung, VaiTro } from '@/types/api'

/**
 * Phiên đăng nhập. Access token CHỈ giữ trong bộ nhớ (không localStorage) để giảm rủi ro XSS;
 * khi tải lại trang, phiên được khôi phục bằng refresh token nằm trong cookie HttpOnly.
 */
interface AuthState {
  accessToken: string | null
  nguoiDung: NguoiDung | null
  /** true sau khi đã thử khôi phục phiên lúc mở trang */
  daKhoiTao: boolean

  datPhien: (duLieu: DangNhapResponse) => void
  xoaPhien: () => void
  capNhatNguoiDung: (nguoiDung: NguoiDung) => void
  danhDauDaKhoiTao: () => void
  coVaiTro: (...vaiTro: VaiTro[]) => boolean
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  accessToken: null,
  nguoiDung: null,
  daKhoiTao: false,

  datPhien: (duLieu) => set({ accessToken: duLieu.accessToken, nguoiDung: duLieu.nguoiDung }),
  xoaPhien: () => set({ accessToken: null, nguoiDung: null }),
  capNhatNguoiDung: (nguoiDung) => set({ nguoiDung }),
  danhDauDaKhoiTao: () => set({ daKhoiTao: true }),
  coVaiTro: (...vaiTro) => {
    const cuaToi = get().nguoiDung?.vaiTro ?? []
    return vaiTro.some((v) => cuaToi.includes(v))
  },
}))
