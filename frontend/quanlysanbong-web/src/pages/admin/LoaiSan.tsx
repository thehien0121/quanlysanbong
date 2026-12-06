import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { BangDuLieu, type CotBang } from '@/components/ui/BangDuLieu'
import { Button } from '@/components/ui/Button'
import { HopThoaiXacNhan } from '@/components/ui/HopThoaiXacNhan'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useLoaiSanQuanLy, useLuuLoaiSan, useXoaLoaiSan } from '@/hooks/useLoaiSan'
import type { LoaiSanQuanLy } from '@/types/danhMuc'
import { gamLoiVaoForm, layThongBaoLoi, maTrangThaiLoi } from '@/utils/loi'

const schema = z.object({
  tenLoai: z.string().trim().min(2, 'Tên loại sân từ 2 đến 50 ký tự').max(50, 'Tên loại sân từ 2 đến 50 ký tự'),
  soNguoiMoiDoi: z
    .number('Vui lòng nhập số người mỗi đội')
    .int('Phải là số nguyên')
    .min(1, 'Từ 1 đến 20')
    .max(20, 'Từ 1 đến 20'),
  moTa: z.string().max(255, 'Mô tả tối đa 255 ký tự'),
})
type DuLieuForm = z.infer<typeof schema>

function FormLoaiSan({ loaiSan, onDong }: { loaiSan: LoaiSanQuanLy | 'moi'; onDong: () => void }) {
  const luu = useLuuLoaiSan()
  const dangSua = loaiSan !== 'moi' ? loaiSan : null
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DuLieuForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      tenLoai: dangSua?.tenLoai ?? '',
      soNguoiMoiDoi: dangSua?.soNguoiMoiDoi ?? 5,
      moTa: dangSua?.moTa ?? '',
    },
  })

  const moTa = useWatch({ control, name: 'moTa' })

  const onSubmit = async (d: DuLieuForm) => {
    try {
      await luu.mutateAsync({ id: dangSua?.id, duLieu: { ...d, moTa: d.moTa.trim() || undefined } })
      toast.success(dangSua ? 'Đã cập nhật loại sân' : 'Đã thêm loại sân')
      onDong()
    } catch (loi) {
      if (gamLoiVaoForm(loi, setError)) return
      if (maTrangThaiLoi(loi) === 409) setError('tenLoai', { message: layThongBaoLoi(loi) })
      else toast.error(layThongBaoLoi(loi))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Input nhan="Tên loại sân" required loi={errors.tenLoai?.message} {...register('tenLoai')} />
      <Input
        nhan="Số người mỗi đội"
        type="number"
        inputMode="numeric"
        required
        loi={errors.soNguoiMoiDoi?.message}
        {...register('soNguoiMoiDoi', { valueAsNumber: true })}
      />
      <Textarea nhan="Mô tả" maxLength={255} doDai={moTa.length} loi={errors.moTa?.message} {...register('moTa')} />
      <div className="flex justify-end gap-2 pt-2">
        <Button kieu="phu" onClick={onDong}>
          Hủy
        </Button>
        <Button type="submit" dangXuLy={isSubmitting}>
          {dangSua ? 'Lưu thay đổi' : 'Thêm loại sân'}
        </Button>
      </div>
    </form>
  )
}

export function TrangLoaiSan() {
  const { data, isPending, isError, error, refetch } = useLoaiSanQuanLy()
  const xoa = useXoaLoaiSan()
  const [dangMo, setDangMo] = useState<LoaiSanQuanLy | 'moi' | null>(null)
  const [canXoa, setCanXoa] = useState<LoaiSanQuanLy | null>(null)

  const thucHienXoa = async () => {
    if (!canXoa) return
    try {
      await xoa.mutateAsync(canXoa.id)
      toast.success('Đã xóa loại sân')
    } catch (loi) {
      toast.error(layThongBaoLoi(loi))
    } finally {
      setCanXoa(null)
    }
  }

  const cot: CotBang<LoaiSanQuanLy>[] = [
    { khoa: 'ten', tieuDe: 'Tên loại', hienThi: (l) => <span className="font-medium">{l.tenLoai}</span> },
    { khoa: 'so', tieuDe: 'Số người/đội', canPhai: true, hienThi: (l) => l.soNguoiMoiDoi },
    { khoa: 'moTa', tieuDe: 'Mô tả', hienThi: (l) => l.moTa ?? '—' },
    { khoa: 'soSan', tieuDe: 'Số sân', canPhai: true, hienThi: (l) => l.soSan },
    {
      khoa: 'thaoTac',
      tieuDe: 'Thao tác',
      hienThi: (l) => (
        <div className="flex gap-1">
          <Button kieu="trong" kichCo="sm" icon={Pencil} onClick={() => setDangMo(l)} aria-label={`Sửa ${l.tenLoai}`}>
            Sửa
          </Button>
          <Button
            kieu="trong"
            kichCo="sm"
            icon={Trash2}
            className="text-red-700"
            disabled={l.soSan > 0}
            title={l.soSan > 0 ? `Còn ${l.soSan} sân thuộc loại này` : undefined}
            onClick={() => setCanXoa(l)}
            aria-label={`Xóa ${l.tenLoai}`}
          >
            Xóa
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <TieuDeTrang
        tieuDe="Loại sân"
        moTa="Phân loại sân theo số người mỗi đội (sân 5, sân 7…)"
        hanhDong={
          <Button icon={Plus} onClick={() => setDangMo('moi')}>
            Thêm loại sân
          </Button>
        }
      />
      {isError ? (
        <div className="rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <TrangThaiRong
            tieuDe="Không tải được danh sách"
            moTa={layThongBaoLoi(error)}
            hanhDong={<Button onClick={() => refetch()}>Thử lại</Button>}
          />
        </div>
      ) : (
        <BangDuLieu
          cot={cot}
          duLieu={data}
          dangTai={isPending}
          khoaDong={(l) => l.id}
          khiRong={<TrangThaiRong tieuDe="Chưa có loại sân nào" moTa="Bấm “Thêm loại sân” để bắt đầu" />}
        />
      )}

      <Modal mo={!!dangMo} onDong={() => setDangMo(null)} tieuDe={dangMo === 'moi' ? 'Thêm loại sân' : 'Sửa loại sân'}>
        {dangMo && <FormLoaiSan loaiSan={dangMo} onDong={() => setDangMo(null)} />}
      </Modal>
      <HopThoaiXacNhan
        mo={!!canXoa}
        tieuDe="Xóa loại sân?"
        noiDung={`Loại sân “${canXoa?.tenLoai ?? ''}” sẽ bị xóa vĩnh viễn.`}
        nhanXacNhan="Xóa"
        kieu="nguyHiem"
        dangXuLy={xoa.isPending}
        onXacNhan={thucHienXoa}
        onDong={() => setCanXoa(null)}
      />
    </div>
  )
}
