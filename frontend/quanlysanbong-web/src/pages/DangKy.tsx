import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'
import { xacThucApi } from '@/api/xacThucApi'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ThongBao } from '@/components/ui/ThongBao'
import { layThongBaoLoi } from '@/utils/loi'

// Quy tắc khớp với validate phía API (DangKyRequest + cấu hình mật khẩu Identity)
const schema = z
  .object({
    hoTen: z.string().trim().min(2, 'Họ tên từ 2 đến 100 ký tự').max(100, 'Họ tên từ 2 đến 100 ký tự'),
    email: z.email('Email không hợp lệ').max(100, 'Email tối đa 100 ký tự'),
    soDienThoai: z.string().regex(/^0\d{9}$/, 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0'),
    matKhau: z
      .string()
      .min(8, 'Mật khẩu tối thiểu 8 ký tự')
      .regex(/[a-z]/, 'Mật khẩu phải có ít nhất một chữ cái thường')
      .regex(/\d/, 'Mật khẩu phải có ít nhất một chữ số'),
    nhapLaiMatKhau: z.string(),
  })
  .refine((d) => d.matKhau === d.nhapLaiMatKhau, {
    message: 'Mật khẩu nhập lại không khớp',
    path: ['nhapLaiMatKhau'],
  })
type DuLieuForm = z.infer<typeof schema>

export function DangKy() {
  const navigate = useNavigate()
  const [loiMayChu, setLoiMayChu] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DuLieuForm>({ resolver: zodResolver(schema) })

  const onSubmit = async (duLieu: DuLieuForm) => {
    setLoiMayChu(null)
    try {
      await xacThucApi.dangKy({
        hoTen: duLieu.hoTen,
        email: duLieu.email,
        soDienThoai: duLieu.soDienThoai,
        matKhau: duLieu.matKhau,
      })
      navigate('/dang-nhap?dangKy=thanhCong', { replace: true })
    } catch (loi) {
      setLoiMayChu(layThongBaoLoi(loi))
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Đăng ký tài khoản</h1>
      <p className="mt-1 text-sm text-slate-500">
        Nếu bạn từng đặt sân tại quầy, hãy dùng đúng số điện thoại đó để xem lại lịch sử đặt sân.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        {loiMayChu && <ThongBao loai="loi">{loiMayChu}</ThongBao>}

        <Input nhan="Họ tên" autoComplete="name" loi={errors.hoTen?.message} {...register('hoTen')} />
        <Input nhan="Email" type="email" autoComplete="email" loi={errors.email?.message} {...register('email')} />
        <Input
          nhan="Số điện thoại"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          loi={errors.soDienThoai?.message}
          {...register('soDienThoai')}
        />
        <Input
          nhan="Mật khẩu"
          type="password"
          autoComplete="new-password"
          loi={errors.matKhau?.message}
          {...register('matKhau')}
        />
        <Input
          nhan="Nhập lại mật khẩu"
          type="password"
          autoComplete="new-password"
          loi={errors.nhapLaiMatKhau?.message}
          {...register('nhapLaiMatKhau')}
        />
        <Button type="submit" dangXuLy={isSubmitting} className="w-full">
          Đăng ký
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Đã có tài khoản?{' '}
        <Link to="/dang-nhap" className="font-semibold text-brand-700 hover:underline">
          Đăng nhập
        </Link>
      </p>
    </div>
  )
}
