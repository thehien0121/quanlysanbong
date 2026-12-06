import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, LockOpen, Plus, Search, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { BangDuLieu, type CotBang } from '@/components/ui/BangDuLieu'
import { Button } from '@/components/ui/Button'
import { HopThoaiXacNhan } from '@/components/ui/HopThoaiXacNhan'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import { PhanTrang } from '@/components/ui/PhanTrang'
import { Select } from '@/components/ui/Select'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useDebounce } from '@/hooks/useDebounce'
import { useDanhSachTaiKhoan, useDoiVaiTro, useKhoaMoKhoa, useTaoTaiKhoan } from '@/hooks/useTaiKhoan'
import { hoTenSchema, matKhauMoiSchema, soDienThoaiSchema } from '@/schemas/matKhau'
import { useAuthStore } from '@/stores/authStore'
import type { TaiKhoan } from '@/types/taiKhoan'
import { dinhDangNgay } from '@/utils/dinhDang'
import { gamLoiVaoForm, layThongBaoLoi } from '@/utils/loi'
import { NHAN_VAI_TRO } from '@/utils/trangThai'

const schemaTao = z.object({
  hoTen: hoTenSchema,
  email: z.email('Email không hợp lệ').max(100, 'Email tối đa 100 ký tự'),
  soDienThoai: soDienThoaiSchema,
  matKhau: matKhauMoiSchema,
  vaiTro: z.enum(['NhanVien', 'Admin']),
})
type FormTao = z.infer<typeof schemaTao>

function ModalTaoTaiKhoan({ mo, onDong }: { mo: boolean; onDong: () => void }) {
  const tao = useTaoTaiKhoan()
  return (
    <Modal mo={mo} onDong={onDong} tieuDe="Tạo tài khoản nhân viên / quản trị">
      <FormTao onDong={onDong} tao={tao} />
    </Modal>
  )
}

function FormTao({ onDong, tao }: { onDong: () => void; tao: ReturnType<typeof useTaoTaiKhoan> }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormTao>({ resolver: zodResolver(schemaTao), defaultValues: { vaiTro: 'NhanVien' } })

  const onSubmit = async (duLieu: FormTao) => {
    try {
      await tao.mutateAsync(duLieu)
      toast.success('Đã tạo tài khoản')
      onDong()
    } catch (loi) {
      if (!gamLoiVaoForm(loi, setError)) toast.error(layThongBaoLoi(loi))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Input nhan="Họ tên" required loi={errors.hoTen?.message} {...register('hoTen')} />
      <Input nhan="Email" type="email" required autoComplete="off" loi={errors.email?.message} {...register('email')} />
      <Input
        nhan="Số điện thoại"
        type="tel"
        inputMode="numeric"
        required
        loi={errors.soDienThoai?.message}
        {...register('soDienThoai')}
      />
      <Input
        nhan="Mật khẩu"
        type="password"
        required
        autoComplete="new-password"
        goiY="Tối thiểu 8 ký tự, có chữ thường và chữ số"
        loi={errors.matKhau?.message}
        {...register('matKhau')}
      />
      <Select nhan="Vai trò" loi={errors.vaiTro?.message} {...register('vaiTro')}>
        <option value="NhanVien">Nhân viên</option>
        <option value="Admin">Quản trị viên</option>
      </Select>
      <div className="flex justify-end gap-2 pt-2">
        <Button kieu="phu" onClick={onDong}>
          Hủy
        </Button>
        <Button type="submit" dangXuLy={isSubmitting}>
          Tạo tài khoản
        </Button>
      </div>
    </form>
  )
}

function ModalDoiVaiTro({ taiKhoan, onDong }: { taiKhoan: TaiKhoan | null; onDong: () => void }) {
  const doiVaiTro = useDoiVaiTro()
  const [vaiTro, setVaiTro] = useState<'NhanVien' | 'Admin'>('NhanVien')

  return (
    <Modal
      mo={!!taiKhoan}
      onDong={onDong}
      tieuDe="Đổi vai trò"
      kichCo="sm"
      chanTrang={
        <>
          <Button kieu="phu" onClick={onDong}>
            Hủy
          </Button>
          <Button
            dangXuLy={doiVaiTro.isPending}
            onClick={async () => {
              if (!taiKhoan) return
              try {
                await doiVaiTro.mutateAsync({ id: taiKhoan.id, vaiTro })
                toast.success('Đã đổi vai trò. Người dùng cần đăng nhập lại.')
                onDong()
              } catch (loi) {
                toast.error(layThongBaoLoi(loi))
              }
            }}
          >
            Lưu
          </Button>
        </>
      }
    >
      {taiKhoan && (
        <div className="space-y-3">
          <p className="text-sm text-slate-700">
            Tài khoản: <strong>{taiKhoan.hoTen}</strong> ({taiKhoan.email})
          </p>
          <Select nhan="Vai trò mới" value={vaiTro} onChange={(e) => setVaiTro(e.target.value as 'NhanVien' | 'Admin')}>
            <option value="NhanVien">Nhân viên</option>
            <option value="Admin">Quản trị viên</option>
          </Select>
        </div>
      )}
    </Modal>
  )
}

export function TrangTaiKhoan() {
  const toi = useAuthStore((s) => s.nguoiDung)
  const [vaiTro, setVaiTro] = useState('')
  const [trangThai, setTrangThai] = useState('')
  const [tuKhoa, setTuKhoa] = useState('')
  const [trang, setTrang] = useState(1)
  const [moTao, setMoTao] = useState(false)
  const [doiVaiTro, setDoiVaiTro] = useState<TaiKhoan | null>(null)
  const [canKhoa, setCanKhoa] = useState<TaiKhoan | null>(null)
  const tuKhoaTre = useDebounce(tuKhoa)
  const khoaMoKhoa = useKhoaMoKhoa()

  const { data, isPending, isError, error, refetch } = useDanhSachTaiKhoan({
    vaiTro: vaiTro || undefined,
    trangThai: (trangThai || undefined) as 'HoatDong' | 'BiKhoa' | undefined,
    tuKhoa: tuKhoaTre.trim() || undefined,
    trang,
    kichThuoc: 10,
  })

  const thucHienKhoa = async (tk: TaiKhoan, khoa: boolean) => {
    try {
      await khoaMoKhoa.mutateAsync({ id: tk.id, khoa })
      toast.success(khoa ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản')
    } catch (loi) {
      toast.error(layThongBaoLoi(loi))
    } finally {
      setCanKhoa(null)
    }
  }

  const cot: CotBang<TaiKhoan>[] = [
    { khoa: 'hoTen', tieuDe: 'Họ tên', hienThi: (t) => <span className="font-medium">{t.hoTen}</span> },
    { khoa: 'email', tieuDe: 'Email', hienThi: (t) => t.email },
    { khoa: 'sdt', tieuDe: 'Số điện thoại', hienThi: (t) => t.soDienThoai ?? '—' },
    { khoa: 'vaiTro', tieuDe: 'Vai trò', hienThi: (t) => NHAN_VAI_TRO[t.vaiTro] ?? t.vaiTro },
    {
      khoa: 'tt',
      tieuDe: 'Trạng thái',
      hienThi: (t) => <NhanTrangThai loai="taiKhoan" trangThai={t.biKhoa ? 'BiKhoa' : 'HoatDong'} />,
    },
    { khoa: 'ngay', tieuDe: 'Ngày tạo', hienThi: (t) => dinhDangNgay(t.ngayTao) },
    {
      khoa: 'thaoTac',
      tieuDe: 'Thao tác',
      hienThi: (t) =>
        t.id === toi?.id ? (
          <span className="text-xs text-slate-500">Tài khoản của bạn</span>
        ) : (
          <div className="flex gap-1">
            {t.vaiTro !== 'KhachHang' && (
              <Button
                kieu="trong"
                kichCo="sm"
                icon={ShieldCheck}
                onClick={() => setDoiVaiTro(t)}
                aria-label={`Đổi vai trò ${t.hoTen}`}
              >
                Vai trò
              </Button>
            )}
            {t.biKhoa ? (
              <Button kieu="trong" kichCo="sm" icon={LockOpen} onClick={() => thucHienKhoa(t, false)}>
                Mở khóa
              </Button>
            ) : (
              <Button kieu="trong" kichCo="sm" icon={Lock} className="text-red-700" onClick={() => setCanKhoa(t)}>
                Khóa
              </Button>
            )}
          </div>
        ),
    },
  ]

  return (
    <div>
      <TieuDeTrang
        tieuDe="Tài khoản"
        moTa="Quản lý tài khoản nhân viên, quản trị viên và khách hàng"
        hanhDong={
          <Button icon={Plus} onClick={() => setMoTao(true)}>
            Tạo tài khoản
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            aria-label="Tìm theo tên, email, số điện thoại"
            placeholder="Tìm theo tên, email, số điện thoại…"
            value={tuKhoa}
            onChange={(e) => {
              setTuKhoa(e.target.value)
              setTrang(1)
            }}
            className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-200 max-sm:min-h-11"
          />
        </div>
        <select
          aria-label="Lọc theo vai trò"
          value={vaiTro}
          onChange={(e) => {
            setVaiTro(e.target.value)
            setTrang(1)
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm max-sm:min-h-11"
        >
          <option value="">Mọi vai trò</option>
          <option value="Admin">Quản trị viên</option>
          <option value="NhanVien">Nhân viên</option>
          <option value="KhachHang">Khách hàng</option>
        </select>
        <select
          aria-label="Lọc theo trạng thái"
          value={trangThai}
          onChange={(e) => {
            setTrangThai(e.target.value)
            setTrang(1)
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm max-sm:min-h-11"
        >
          <option value="">Mọi trạng thái</option>
          <option value="HoatDong">Hoạt động</option>
          <option value="BiKhoa">Bị khóa</option>
        </select>
      </div>

      {isError ? (
        <div className="rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <TrangThaiRong
            tieuDe="Không tải được danh sách"
            moTa={layThongBaoLoi(error)}
            hanhDong={<Button onClick={() => refetch()}>Thử lại</Button>}
          />
        </div>
      ) : (
        <>
          <BangDuLieu
            cot={cot}
            duLieu={data?.duLieu}
            dangTai={isPending}
            khoaDong={(t) => t.id}
            khiRong={<TrangThaiRong tieuDe="Không có tài khoản phù hợp" moTa="Thử đổi bộ lọc hoặc từ khóa tìm kiếm" />}
          />
          {data && (
            <PhanTrang trang={data.trang} kichThuoc={data.kichThuoc} tongSo={data.tongSo} onDoiTrang={setTrang} />
          )}
        </>
      )}

      <ModalTaoTaiKhoan mo={moTao} onDong={() => setMoTao(false)} />
      <ModalDoiVaiTro taiKhoan={doiVaiTro} onDong={() => setDoiVaiTro(null)} />
      <HopThoaiXacNhan
        mo={!!canKhoa}
        tieuDe="Khóa tài khoản?"
        noiDung={`${canKhoa?.hoTen ?? ''} sẽ không đăng nhập được và bị đăng xuất khỏi mọi thiết bị. Bạn có thể mở khóa lại bất cứ lúc nào.`}
        nhanXacNhan="Khóa tài khoản"
        kieu="nguyHiem"
        dangXuLy={khoaMoKhoa.isPending}
        onXacNhan={() => canKhoa && thucHienKhoa(canKhoa, true)}
        onDong={() => setCanKhoa(null)}
      />
    </div>
  )
}
