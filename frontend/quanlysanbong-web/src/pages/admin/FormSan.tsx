import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { QuanLyAnhSan } from '@/components/san/QuanLyAnhSan'
import { Button } from '@/components/ui/Button'
import { HopThoaiXacNhan } from '@/components/ui/HopThoaiXacNhan'
import { Input } from '@/components/ui/Input'
import { ODangTai } from '@/components/ui/ODangTai'
import { OTien } from '@/components/ui/OTien'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useLoaiSanQuanLy } from '@/hooks/useLoaiSan'
import { useLuuSan, useSanQuanLy, useXoaSan } from '@/hooks/useSan'
import type { SanChiTietQuanLy } from '@/types/san'
import { gamLoiVaoForm, layThongBaoLoi, maTrangThaiLoi } from '@/utils/loi'

const schema = z.object({
  tenSan: z.string().trim().min(2, 'Tên sân từ 2 đến 50 ký tự').max(50, 'Tên sân từ 2 đến 50 ký tự'),
  loaiSanId: z.number('Vui lòng chọn loại sân').int().min(1, 'Vui lòng chọn loại sân'),
  giaThue: z
    .number()
    .min(0, 'Giá thuê không âm')
    .max(10_000_000, 'Giá thuê tối đa 10.000.000 đ')
    .refine((v) => v % 1000 === 0, 'Giá thuê phải là bội số của 1.000 đ'),
  moTa: z.string().max(2000, 'Mô tả tối đa 2000 ký tự'),
  trangThai: z.enum(['HoatDong', 'BaoTri', 'NgungHoatDong']),
})
type DuLieuForm = z.infer<typeof schema>

function FormThongTin({ san }: { san: SanChiTietQuanLy | null }) {
  const navigate = useNavigate()
  const { data: loaiSan } = useLoaiSanQuanLy()
  const luu = useLuuSan()
  const xoa = useXoaSan()
  const [canXoa, setCanXoa] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DuLieuForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      tenSan: san?.tenSan ?? '',
      loaiSanId: san?.loaiSanId ?? undefined,
      giaThue: san?.giaThue ?? 300_000,
      moTa: san?.moTa ?? '',
      trangThai: san?.trangThai ?? 'HoatDong',
    },
  })
  const moTa = useWatch({ control, name: 'moTa' })

  const onSubmit = async (d: DuLieuForm) => {
    try {
      const kq = await luu.mutateAsync({ id: san?.id, duLieu: { ...d, moTa: d.moTa.trim() || undefined } })
      if (!san) {
        toast.success('Đã thêm sân. Bạn có thể tải ảnh lên ngay bây giờ.')
        navigate(`/admin/san/${kq.id}`, { replace: true })
        return
      }
      toast.success('Đã lưu thay đổi')
      // S2: đổi sang bảo trì/ngừng hoạt động khi còn đơn sắp tới → nhắc liên hệ khách
      if (d.trangThai !== 'HoatDong' && kq.soDonSapToi > 0)
        toast.warning(`Sân còn ${kq.soDonSapToi} đơn sắp tới. Hãy liên hệ khách để sắp xếp lại.`, { duration: 8000 })
    } catch (loi) {
      if (gamLoiVaoForm(loi, setError)) return
      if (maTrangThaiLoi(loi) === 409) setError('tenSan', { message: layThongBaoLoi(loi) })
      else toast.error(layThongBaoLoi(loi))
    }
  }

  const thucHienXoa = async () => {
    if (!san) return
    try {
      await xoa.mutateAsync(san.id)
      toast.success('Đã xóa sân')
      navigate('/admin/san', { replace: true })
    } catch (loi) {
      toast.error(layThongBaoLoi(loi), { duration: 8000 })
      setCanXoa(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
    >
      <h2 className="text-lg font-semibold text-slate-900">Thông tin sân</h2>
      <Input nhan="Tên sân" required loi={errors.tenSan?.message} {...register('tenSan')} />
      <Select
        nhan="Loại sân"
        loi={errors.loaiSanId?.message}
        {...register('loaiSanId', { setValueAs: (v) => (v === '' ? undefined : Number(v)) })}
      >
        <option value="">— Chọn loại sân —</option>
        {loaiSan?.map((l) => (
          <option key={l.id} value={l.id}>
            {l.tenLoai}
          </option>
        ))}
      </Select>
      <Controller
        control={control}
        name="giaThue"
        render={({ field }) => (
          <OTien
            nhan="Giá thuê / khung 90 phút"
            required
            value={field.value}
            onChange={field.onChange}
            ref={field.ref}
            loi={errors.giaThue?.message}
            goiY="Đổi giá không ảnh hưởng các đơn đã đặt"
          />
        )}
      />
      <Select nhan="Trạng thái" loi={errors.trangThai?.message} {...register('trangThai')}>
        <option value="HoatDong">Hoạt động</option>
        <option value="BaoTri">Bảo trì (tạm không cho đặt)</option>
        <option value="NgungHoatDong">Ngừng hoạt động</option>
      </Select>
      <Textarea
        nhan="Mô tả"
        rows={5}
        maxLength={2000}
        doDai={moTa.length}
        loi={errors.moTa?.message}
        {...register('moTa')}
      />
      <div className="flex flex-wrap justify-between gap-2 pt-2">
        <Button type="submit" dangXuLy={isSubmitting}>
          {san ? 'Lưu thay đổi' : 'Thêm sân'}
        </Button>
        {san && (
          <Button kieu="trong" icon={Trash2} className="text-red-700" onClick={() => setCanXoa(true)}>
            Xóa sân
          </Button>
        )}
      </div>
      <HopThoaiXacNhan
        mo={canXoa}
        tieuDe="Xóa sân?"
        noiDung={`Sân “${san?.tenSan ?? ''}” và toàn bộ ảnh sẽ bị xóa. Sân đã có đơn thì không xóa được – hãy chuyển sang “Ngừng hoạt động”.`}
        nhanXacNhan="Xóa sân"
        kieu="nguyHiem"
        dangXuLy={xoa.isPending}
        onXacNhan={thucHienXoa}
        onDong={() => setCanXoa(false)}
      />
    </form>
  )
}

export function FormSan() {
  const { id } = useParams()
  const sanId = id ? Number(id) : undefined
  const { data: san, isPending, isError, error } = useSanQuanLy(sanId)

  return (
    <div>
      <Link to="/admin/san" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-800">
        <ArrowLeft className="size-4" aria-hidden /> Danh sách sân
      </Link>
      <TieuDeTrang tieuDe={sanId ? (san?.tenSan ?? 'Chi tiết sân') : 'Thêm sân mới'} />

      {sanId !== undefined && isPending && <ODangTai />}
      {sanId !== undefined && isError && (
        <div className="rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <TrangThaiRong
            tieuDe={maTrangThaiLoi(error) === 404 ? 'Không tìm thấy sân' : 'Không tải được sân'}
            moTa={layThongBaoLoi(error)}
            hanhDong={
              <Link to="/admin/san" className="text-sm font-semibold text-brand-700 hover:underline">
                Về danh sách sân
              </Link>
            }
          />
        </div>
      )}
      {(sanId === undefined || san) && (
        <div className="grid gap-6 xl:grid-cols-2">
          {/* key: nạp lại form khi chuyển sang sân khác */}
          <FormThongTin key={san?.id ?? 'moi'} san={san ?? null} />
          {san ? (
            <QuanLyAnhSan sanId={san.id} hinhAnh={san.hinhAnh} />
          ) : (
            <div className="rounded-xl border-2 border-dashed border-slate-300 p-6 text-sm text-slate-600">
              Lưu thông tin sân trước, sau đó bạn có thể tải ảnh lên.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
