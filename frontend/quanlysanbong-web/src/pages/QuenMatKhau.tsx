import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { taiKhoanApi } from '@/api/taiKhoanApi'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ThongBao } from '@/components/ui/ThongBao'
import { layThongBaoLoi } from '@/utils/loi'

const schema = z.object({ email: z.email('Email không hợp lệ') })
type DuLieuForm = z.infer<typeof schema>

export function QuenMatKhau() {
  const [thongBao, setThongBao] = useState<string | null>(null)
  const [loiMayChu, setLoiMayChu] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DuLieuForm>({ resolver: zodResolver(schema) })

  const onSubmit = async ({ email }: DuLieuForm) => {
    setLoiMayChu(null)
    try {
      const kq = await taiKhoanApi.quenMatKhau(email)
      setThongBao(kq.thongBao)
    } catch (loi) {
      setLoiMayChu(layThongBaoLoi(loi))
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12">
      <h1 className="text-2xl font-bold text-slate-900">Quên mật khẩu</h1>
      <p className="mt-1 text-sm text-slate-600">Nhập email đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.</p>

      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        {thongBao ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <MailCheck className="size-10 text-brand-600" aria-hidden />
            <p role="status" className="text-sm text-slate-700">
              {thongBao}
            </p>
            <p className="text-xs text-slate-500">Không thấy email? Kiểm tra thư mục spam hoặc thử lại sau vài phút.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {loiMayChu && <ThongBao loai="loi">{loiMayChu}</ThongBao>}
            <Input nhan="Email" type="email" autoComplete="email" loi={errors.email?.message} {...register('email')} />
            <Button type="submit" dangXuLy={isSubmitting} className="w-full">
              Gửi liên kết đặt lại
            </Button>
          </form>
        )}
      </div>

      <p className="mt-4 text-center text-sm text-slate-600">
        <Link to="/dang-nhap" className="font-semibold text-brand-700 hover:underline">
          ← Quay lại đăng nhập
        </Link>
      </p>
    </div>
  )
}
