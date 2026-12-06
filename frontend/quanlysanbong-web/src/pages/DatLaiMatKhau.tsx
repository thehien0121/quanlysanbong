import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { taiKhoanApi } from '@/api/taiKhoanApi'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ThongBao } from '@/components/ui/ThongBao'
import { matKhauMoiSchema } from '@/schemas/matKhau'
import { layThongBaoLoi } from '@/utils/loi'

const schema = z
  .object({ matKhauMoi: matKhauMoiSchema, nhapLai: z.string() })
  .refine((d) => d.matKhauMoi === d.nhapLai, { message: 'Mật khẩu nhập lại không khớp', path: ['nhapLai'] })
type DuLieuForm = z.infer<typeof schema>

export function DatLaiMatKhau() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const email = params.get('email')
  const token = params.get('token')
  const [loiMayChu, setLoiMayChu] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DuLieuForm>({ resolver: zodResolver(schema) })

  const onSubmit = async ({ matKhauMoi }: DuLieuForm) => {
    if (!email || !token) return
    setLoiMayChu(null)
    try {
      await taiKhoanApi.datLaiMatKhau({ email, token, matKhauMoi })
      toast.success('Đã đặt lại mật khẩu. Mời bạn đăng nhập.')
      navigate('/dang-nhap', { replace: true })
    } catch (loi) {
      setLoiMayChu(layThongBaoLoi(loi))
    }
  }

  const lienKetHong = !email || !token || (loiMayChu?.includes('Liên kết') ?? false)

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Đặt lại mật khẩu</h1>

      {!email || !token ? (
        <div className="mt-6 space-y-3">
          <ThongBao loai="loi">Liên kết không hợp lệ. Vui lòng mở lại đúng liên kết trong email.</ThongBao>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
        >
          {loiMayChu && <ThongBao loai="loi">{loiMayChu}</ThongBao>}
          <Input nhan="Email" value={email} readOnly disabled />
          <Input
            nhan="Mật khẩu mới"
            type="password"
            autoComplete="new-password"
            loi={errors.matKhauMoi?.message}
            {...register('matKhauMoi')}
          />
          <Input
            nhan="Nhập lại mật khẩu mới"
            type="password"
            autoComplete="new-password"
            loi={errors.nhapLai?.message}
            {...register('nhapLai')}
          />
          <Button type="submit" dangXuLy={isSubmitting} className="w-full">
            Đặt lại mật khẩu
          </Button>
        </form>
      )}

      {lienKetHong && (
        <p className="mt-4 text-center text-sm text-slate-600">
          <Link to="/quen-mat-khau" className="font-semibold text-brand-700 hover:underline">
            Gửi lại liên kết đặt lại mật khẩu
          </Link>
        </p>
      )}
    </div>
  )
}
