import { api } from '@/api/axiosClient'
import type { KetQuaPhanTrang, NguoiDung } from '@/types/api'
import type { LocTaiKhoan, TaiKhoan, TaoTaiKhoanRequest } from '@/types/taiKhoan'

export const taiKhoanApi = {
  quenMatKhau: async (email: string) =>
    (await api.post<{ thongBao: string }>('/xac-thuc/quen-mat-khau', { email })).data,
  datLaiMatKhau: async (duLieu: { email: string; token: string; matKhauMoi: string }) => {
    await api.post('/xac-thuc/dat-lai-mat-khau', duLieu)
  },
  capNhatHoSo: async (duLieu: { hoTen: string; soDienThoai: string }) =>
    (await api.put<NguoiDung>('/tai-khoan/toi', duLieu)).data,
  doiMatKhau: async (duLieu: { matKhauHienTai: string; matKhauMoi: string }) => {
    await api.put('/tai-khoan/toi/mat-khau', duLieu)
  },

  // --- Admin ---
  danhSach: async (loc: LocTaiKhoan) =>
    (await api.get<KetQuaPhanTrang<TaiKhoan>>('/quan-ly/tai-khoan', { params: loc })).data,
  tao: async (duLieu: TaoTaiKhoanRequest) => (await api.post<TaiKhoan>('/quan-ly/tai-khoan', duLieu)).data,
  doiVaiTro: async (id: number, vaiTro: 'NhanVien' | 'Admin') =>
    (await api.put<TaiKhoan>(`/quan-ly/tai-khoan/${id}/vai-tro`, { vaiTro })).data,
  khoa: async (id: number) => {
    await api.post(`/quan-ly/tai-khoan/${id}/khoa`)
  },
  moKhoa: async (id: number) => {
    await api.post(`/quan-ly/tai-khoan/${id}/mo-khoa`)
  },
}
