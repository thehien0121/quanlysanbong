import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ODangTai } from '@/components/ui/ODangTai'
import { Select } from '@/components/ui/Select'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useCapNhatCauHinh, useCauHinhQuanLy } from '@/hooks/useCauHinh'
import type { CauHinhQuanLy } from '@/types/cauHinh'
import { layThongBaoLoi } from '@/utils/loi'

const NHAN: Record<string, { nhan: string; goiY?: string }> = {
  TenCoSo: { nhan: 'Tên cơ sở', goiY: 'Hiển thị ở đầu trang, email và hóa đơn' },
  DiaChi: { nhan: 'Địa chỉ' },
  SoDienThoai: { nhan: 'Số điện thoại liên hệ' },
  EmailLienHe: { nhan: 'Email liên hệ' },
  GioMoCua: { nhan: 'Giờ mở cửa' },
  GioDongCua: { nhan: 'Giờ đóng cửa', goiY: 'Phải chứa trọn mọi khung giờ đang có' },
  SoGioDuocHuy: { nhan: 'Khách được hủy trước giờ đá (giờ)', goiY: '0 – 72 giờ' },
  SoNgayDatTruocToiDa: { nhan: 'Được đặt trước tối đa (ngày)', goiY: '1 – 60 ngày' },
  SoDonChoToiDa: { nhan: 'Số đơn chờ xác nhận tối đa mỗi khách', goiY: '1 – 10 đơn' },
  NganHang: { nhan: 'Ngân hàng' },
  SoTaiKhoan: { nhan: 'Số tài khoản', goiY: '6 – 20 chữ số' },
  ChuTaiKhoan: { nhan: 'Chủ tài khoản', goiY: 'Tự động viết hoa' },
  BatGuiEmail: { nhan: 'Gửi email thông báo cho khách' },
}

function TheNhom({ nhom, muc }: { nhom: string; muc: CauHinhQuanLy[] }) {
  const luu = useCapNhatCauHinh()
  const [loi, setLoi] = useState<string | null>(null)
  const macDinh = Object.fromEntries(muc.map((m) => [m.khoa, m.giaTri]))
  const {
    register,
    handleSubmit,
    reset,
    formState: { dirtyFields, isDirty },
  } = useForm<Record<string, string>>({ defaultValues: macDinh })

  const onSubmit = async (gia: Record<string, string>) => {
    setLoi(null)
    // Chỉ gửi các khóa đã đổi
    const thayDoi = Object.fromEntries(Object.keys(dirtyFields).map((k) => [k, gia[k]]))
    try {
      const moi = await luu.mutateAsync(thayDoi)
      reset(Object.fromEntries(moi.filter((m) => m.nhom === nhom).map((m) => [m.khoa, m.giaTri])))
      toast.success(`Đã lưu “${nhom}”`)
    } catch (e) {
      setLoi(layThongBaoLoi(e))
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
    >
      <h2 className="text-lg font-semibold text-slate-900">{nhom}</h2>
      {loi && <ThongBao loai="loi">{loi}</ThongBao>}
      <div className="grid gap-4 sm:grid-cols-2">
        {muc.map((m) => {
          const nhan = NHAN[m.khoa] ?? { nhan: m.khoa }
          if (m.kieu === 'Bool')
            return (
              <Select key={m.khoa} nhan={nhan.nhan} {...register(m.khoa)}>
                <option value="true">Bật</option>
                <option value="false">Tắt</option>
              </Select>
            )
          return (
            <Input
              key={m.khoa}
              nhan={nhan.nhan}
              goiY={nhan.goiY}
              type={
                m.kieu === 'Gio' ? 'time' : m.kieu === 'SoNguyen' ? 'number' : m.kieu === 'Email' ? 'email' : 'text'
              }
              inputMode={m.kieu === 'SoTaiKhoan' || m.kieu === 'SoDienThoai' ? 'numeric' : undefined}
              className={m.khoa === 'DiaChi' || m.khoa === 'TenCoSo' ? 'sm:col-span-2' : undefined}
              {...register(m.khoa)}
            />
          )
        })}
      </div>
      <Button type="submit" dangXuLy={luu.isPending} disabled={!isDirty}>
        Lưu
      </Button>
    </form>
  )
}

export function TrangCauHinh() {
  const { data, isPending, isError, error, refetch } = useCauHinhQuanLy()

  const nhoms = data ? [...new Set(data.map((m) => m.nhom))] : []

  return (
    <div>
      <TieuDeTrang
        tieuDe="Cấu hình hệ thống"
        moTa="Thông tin cơ sở, giờ hoạt động, quy định đặt/hủy và thông tin chuyển khoản"
      />
      {isPending && <ODangTai />}
      {isError && (
        <div className="rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <TrangThaiRong
            tieuDe="Không tải được cấu hình"
            moTa={layThongBaoLoi(error)}
            hanhDong={<Button onClick={() => refetch()}>Thử lại</Button>}
          />
        </div>
      )}
      {data && (
        <div className="grid gap-6 xl:grid-cols-2">
          {nhoms.map((nhom) => (
            // key theo giá trị để form nạp lại khi dữ liệu đổi từ nơi khác
            <TheNhom
              key={nhom + JSON.stringify(data.filter((m) => m.nhom === nhom).map((m) => m.giaTri))}
              nhom={nhom}
              muc={data.filter((m) => m.nhom === nhom)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
