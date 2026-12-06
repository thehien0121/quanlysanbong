import { NHAN_DAT_SAN, NHAN_SAN, NHAN_TAI_KHOAN, type NhanMau } from '@/utils/trangThai'

type Props =
  | { loai: 'datSan'; trangThai: keyof typeof NHAN_DAT_SAN }
  | { loai: 'san'; trangThai: keyof typeof NHAN_SAN }
  | { loai: 'taiKhoan'; trangThai: keyof typeof NHAN_TAI_KHOAN }

/** Badge trạng thái: luôn có chữ (không chỉ dựa vào màu). */
export function NhanTrangThai(props: Props) {
  const bang: Record<string, NhanMau> =
    props.loai === 'datSan' ? NHAN_DAT_SAN : props.loai === 'san' ? NHAN_SAN : NHAN_TAI_KHOAN
  const m = bang[props.trangThai]
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${m.lop}`}
    >
      {m.nhan}
    </span>
  )
}
