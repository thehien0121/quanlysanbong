import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { xacThucApi } from '@/api/xacThucApi'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ThongBao } from '@/components/ui/ThongBao'
import { useAuthStore } from '@/stores/authStore'
import { VAI_TRO, type NguoiDung } from '@/types/api'
import { layThongBaoLoi } from '@/utils/loi'

const schema = z.object({
  email: z.email('Email không hợp lệ'),
  matKhau: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})
type DuLieuForm = z.infer<typeof schema>

/** Chỉ cho phép quay lại đường dẫn nội bộ (chống open redirect). */
function duongDanSauDangNhap(nguoiDung: NguoiDung, quayLai: string | null): string {
  if (quayLai && quayLai.startsWith('/') && !quayLai.startsWith('//')) return quayLai
  const laNhanVien = nguoiDung.vaiTro.some((v) => v === VAI_TRO.Admin || v === VAI_TRO.NhanVien)
  return laNhanVien ? '/admin' : '/'
}

export function DangNhap() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const nguoiDungHienTai = useAuthStore((s) => s.nguoiDung)
  const [loiMayChu, setLoiMayChu] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DuLieuForm>({ resolver: zodResolver(schema) })

  if (nguoiDungHienTai) return <Navigate to={duongDanSauDangNhap(nguoiDungHienTai, params.get('quayLai'))} replace />

  const onSubmit = async (duLieu: DuLieuForm) => {
    setLoiMayChu(null)
    try {
      const nguoiDung = await xacThucApi.dangNhap(duLieu)
      navigate(duongDanSauDangNhap(nguoiDung, params.get('quayLai')), { replace: true })
    } catch (loi) {
      setLoiMayChu(layThongBaoLoi(loi))
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Đăng nhập</h1>
      <p className="mt-1 text-sm text-slate-500">Đăng nhập để đặt sân và theo dõi đơn của bạn.</p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
      >
        {params.get('dangKy') === 'thanhCong' && (
          <ThongBao loai="thanhCong">Đăng ký thành công! Mời bạn đăng nhập.</ThongBao>
        )}
        {loiMayChu && <ThongBao loai="loi">{loiMayChu}</ThongBao>}

        <Input nhan="Email" type="email" autoComplete="email" loi={errors.email?.message} {...register('email')} />
        <Input
          nhan="Mật khẩu"
          type="password"
          autoComplete="current-password"
          loi={errors.matKhau?.message}
          {...register('matKhau')}
        />
        <div className="text-right">
          <Link to="/quen-mat-khau" className="text-sm font-medium text-brand-700 hover:underline">
            Quên mật khẩu?
          </Link>
        </div>
        <Button type="submit" dangXuLy={isSubmitting} className="w-full">
          Đăng nhập
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Chưa có tài khoản?{' '}
        <Link to="/dang-ky" className="font-semibold text-brand-700 hover:underline">
          Đăng ký ngay
        </Link>
      </p>
    </div>
  )
}
