import { z } from 'zod'

/** Quy tắc mật khẩu khớp cấu hình Identity ở API: ≥ 8 ký tự, có chữ thường và chữ số. */
export const matKhauMoiSchema = z
  .string()
  .min(8, 'Mật khẩu tối thiểu 8 ký tự')
  .regex(/[a-z]/, 'Mật khẩu phải có ít nhất một chữ cái thường')
  .regex(/\d/, 'Mật khẩu phải có ít nhất một chữ số')

export const soDienThoaiSchema = z.string().regex(/^0\d{9}$/, 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0')
export const hoTenSchema = z.string().trim().min(2, 'Họ tên từ 2 đến 100 ký tự').max(100, 'Họ tên từ 2 đến 100 ký tự')
