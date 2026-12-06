import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { xacThucApi } from '@/api/xacThucApi'
import { taiKhoanApi } from '@/api/taiKhoanApi'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ThongBao } from '@/components/ui/ThongBao'
import { hoTenSchema, matKhauMoiSchema, soDienThoaiSchema } from '@/schemas/matKhau'
import { useAuthStore } from '@/stores/authStore'
import { gamLoiVaoForm, layThongBaoLoi, maTrangThaiLoi } from '@/utils/loi'

const schemaThongTin = z.object({ hoTen: hoTenSchema, soDienThoai: soDienThoaiSchema })
type FormThongTin = z.infer<typeof schemaThongTin>

const schemaMatKhau = z
  .object({
    matKhauHienTai: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
    matKhauMoi: matKhauMoiSchema,
    nhapLai: z.string(),
  })
  .refine((d) => d.matKhauMoi === d.nhapLai, { message: 'Mật khẩu nhập lại không khớp', path: ['nhapLai'] })
type FormMatKhau = z.infer<typeof schemaMatKhau>

function TheThongTin() {
  const nguoiDung = useAuthStore((s) => s.nguoiDung)!
  const capNhatNguoiDung = useAuthStore((s) => s.capNhatNguoiDung)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormThongTin>({
    resolver: zodResolver(schemaThongTin),
    defaultValues: { hoTen: nguoiDung.hoTen, soDienThoai: nguoiDung.soDienThoai ?? '' },
  })

  const onSubmit = async (duLieu: FormThongTin) => {
    try {
      capNhatNguoiDung(await taiKhoanApi.capNhatHoSo(duLieu))
      toast.success('Đã cập nhật hồ sơ')
    } catch (loi) {
      if (gamLoiVaoForm(loi, setError)) return
      // 409: số điện thoại trùng → hiện ngay dưới ô số điện thoại
      if (maTrangThaiLoi(loi) === 409) setError('soDienThoai', { message: layThongBaoLoi(loi) })
      else toast.error(layThongBaoLoi(loi))
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
    >
      <h2 className="text-lg font-semibold text-slate-900">Thông tin cá nhân</h2>
      <Input
        nhan="Email"
        value={nguoiDung.email}
        readOnly
        disabled
        goiY="Email dùng để đăng nhập, không thể thay đổi"
      />
      <Input nhan="Họ tên" autoComplete="name" loi={errors.hoTen?.message} {...register('hoTen')} />
      <Input
        nhan="Số điện thoại"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        loi={errors.soDienThoai?.message}
        {...register('soDienThoai')}
      />
      <Button type="submit" dangXuLy={isSubmitting} disabled={!isDirty}>
        Lưu thay đổi
      </Button>
    </form>
  )
}

function TheDoiMatKhau() {
  const navigate = useNavigate()
  const [loiMayChu, setLoiMayChu] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormMatKhau>({ resolver: zodResolver(schemaMatKhau) })

  const onSubmit = async ({ matKhauHienTai, matKhauMoi }: FormMatKhau) => {
    setLoiMayChu(null)
    try {
      await taiKhoanApi.doiMatKhau({ matKhauHienTai, matKhauMoi })
      toast.success('Đã đổi mật khẩu. Vui lòng đăng nhập lại.')
      await xacThucApi.dangXuat()
      navigate('/dang-nhap', { replace: true })
    } catch (loi) {
      setLoiMayChu(layThongBaoLoi(loi))
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
    >
      <h2 className="text-lg font-semibold text-slate-900">Đổi mật khẩu</h2>
      {loiMayChu && <ThongBao loai="loi">{loiMayChu}</ThongBao>}
      <Input
        nhan="Mật khẩu hiện tại"
        type="password"
        autoComplete="current-password"
        loi={errors.matKhauHienTai?.message}
        {...register('matKhauHienTai')}
      />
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
      <p className="text-xs text-slate-500">Sau khi đổi, bạn sẽ bị đăng xuất khỏi mọi thiết bị.</p>
      <Button type="submit" dangXuLy={isSubmitting}>
        Đổi mật khẩu
      </Button>
    </form>
  )
}

export function HoSo() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Hồ sơ cá nhân</h1>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <TheThongTin />
        <TheDoiMatKhau />
      </div>
    </div>
  )
}
