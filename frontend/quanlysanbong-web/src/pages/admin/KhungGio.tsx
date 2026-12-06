import { Clock, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { BangDuLieu, type CotBang } from '@/components/ui/BangDuLieu'
import { Button } from '@/components/ui/Button'
import { HopThoaiXacNhan } from '@/components/ui/HopThoaiXacNhan'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useCauHinhCongKhai } from '@/hooks/useCauHinhCongKhai'
import { useKhungGioQuanLy, useLuuKhungGio, useXoaKhungGio } from '@/hooks/useKhungGio'
import type { KhungGioQuanLy } from '@/types/danhMuc'
import { layThongBaoLoi } from '@/utils/loi'

const SO_PHUT = 90

/** "17:30" → "19:00" (chỉ để xem trước; server mới là nơi kiểm tra chính thức). */
function tinhGioKetThuc(gioBatDau: string): string | null {
  const m = /^(\d{2}):(\d{2})$/.exec(gioBatDau)
  if (!m) return null
  const tong = Number(m[1]) * 60 + Number(m[2]) + SO_PHUT
  if (tong >= 24 * 60) return null
  return `${String(Math.floor(tong / 60)).padStart(2, '0')}:${String(tong % 60).padStart(2, '0')}`
}

function FormKhungGio({ khung, onDong }: { khung: KhungGioQuanLy | 'moi'; onDong: () => void }) {
  const luu = useLuuKhungGio()
  const dangSua = khung !== 'moi' ? khung : null
  const [gio, setGio] = useState(dangSua?.gioBatDau ?? '')
  const [loi, setLoi] = useState<string | null>(null)
  const ketThuc = tinhGioKetThuc(gio)
  const khoaGio = (dangSua?.soDon ?? 0) > 0

  const xacNhan = async () => {
    if (!ketThuc) return setLoi('Vui lòng chọn giờ bắt đầu hợp lệ')
    setLoi(null)
    try {
      await luu.mutateAsync({ id: dangSua?.id, duLieu: { gioBatDau: gio, kichHoat: dangSua?.kichHoat ?? true } })
      toast.success(dangSua ? 'Đã cập nhật khung giờ' : 'Đã thêm khung giờ')
      onDong()
    } catch (e) {
      setLoi(layThongBaoLoi(e))
    }
  }

  return (
    <div className="space-y-4">
      <Input
        nhan="Giờ bắt đầu"
        type="time"
        step={300}
        required
        value={gio}
        disabled={khoaGio}
        goiY={khoaGio ? `Khung đã có ${dangSua?.soDon} đơn nên không đổi được giờ` : 'Mỗi khung dài đúng 90 phút'}
        onChange={(e) => setGio(e.target.value)}
        loi={loi ?? undefined}
      />
      <p className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
        <Clock className="size-4" aria-hidden />
        {ketThuc ? (
          <>
            Khung giờ:{' '}
            <strong>
              {gio} – {ketThuc}
            </strong>
          </>
        ) : (
          'Chọn giờ bắt đầu để xem giờ kết thúc'
        )}
      </p>
      <div className="flex justify-end gap-2 pt-2">
        <Button kieu="phu" onClick={onDong}>
          Hủy
        </Button>
        <Button dangXuLy={luu.isPending} onClick={xacNhan}>
          {dangSua ? 'Lưu thay đổi' : 'Thêm khung giờ'}
        </Button>
      </div>
    </div>
  )
}

export function TrangKhungGio() {
  const { data, isPending, isError, error, refetch } = useKhungGioQuanLy()
  const { data: cauHinh } = useCauHinhCongKhai()
  const luu = useLuuKhungGio()
  const xoa = useXoaKhungGio()
  const [dangMo, setDangMo] = useState<KhungGioQuanLy | 'moi' | null>(null)
  const [canXoa, setCanXoa] = useState<KhungGioQuanLy | null>(null)
  const [canTat, setCanTat] = useState<KhungGioQuanLy | null>(null)

  const batTat = async (k: KhungGioQuanLy, kichHoat: boolean) => {
    try {
      await luu.mutateAsync({ id: k.id, duLieu: { gioBatDau: k.gioBatDau, kichHoat } })
      toast.success(kichHoat ? 'Đã bật khung giờ' : 'Đã tắt khung giờ')
    } catch (loi) {
      toast.error(layThongBaoLoi(loi))
    } finally {
      setCanTat(null)
    }
  }

  const thucHienXoa = async () => {
    if (!canXoa) return
    try {
      await xoa.mutateAsync(canXoa.id)
      toast.success('Đã xóa khung giờ')
    } catch (loi) {
      toast.error(layThongBaoLoi(loi))
    } finally {
      setCanXoa(null)
    }
  }

  const cot: CotBang<KhungGioQuanLy>[] = [
    {
      khoa: 'khung',
      tieuDe: 'Khung giờ',
      hienThi: (k) => (
        <span className="font-medium tabular-nums">
          {k.gioBatDau} – {k.gioKetThuc}
        </span>
      ),
    },
    {
      khoa: 'tt',
      tieuDe: 'Cho đặt',
      hienThi: (k) => (
        <button
          type="button"
          role="switch"
          aria-checked={k.kichHoat}
          aria-label={`${k.kichHoat ? 'Tắt' : 'Bật'} khung ${k.gioBatDau}`}
          onClick={() => (k.kichHoat && k.soDonSapToi > 0 ? setCanTat(k) : batTat(k, !k.kichHoat))}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
            k.kichHoat ? 'bg-brand-600' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${
              k.kichHoat ? 'translate-x-5.5' : 'translate-x-0.5'
            }`}
          />
        </button>
      ),
    },
    { khoa: 'soDon', tieuDe: 'Số đơn', canPhai: true, hienThi: (k) => k.soDon },
    {
      khoa: 'thaoTac',
      tieuDe: 'Thao tác',
      hienThi: (k) => (
        <div className="flex gap-1">
          <Button
            kieu="trong"
            kichCo="sm"
            icon={Pencil}
            onClick={() => setDangMo(k)}
            aria-label={`Sửa khung ${k.gioBatDau}`}
          >
            Sửa
          </Button>
          <Button
            kieu="trong"
            kichCo="sm"
            icon={Trash2}
            className="text-red-700"
            disabled={k.soDon > 0}
            title={k.soDon > 0 ? 'Khung đã có đơn, chỉ có thể tắt' : undefined}
            onClick={() => setCanXoa(k)}
            aria-label={`Xóa khung ${k.gioBatDau}`}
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
        tieuDe="Khung giờ"
        moTa={
          cauHinh
            ? `Mỗi khung dài 90 phút. Giờ mở cửa: ${cauHinh.gioMoCua} – ${cauHinh.gioDongCua}`
            : 'Mỗi khung dài 90 phút'
        }
        hanhDong={
          <Button icon={Plus} onClick={() => setDangMo('moi')}>
            Thêm khung giờ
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
          khoaDong={(k) => k.id}
          khiRong={<TrangThaiRong tieuDe="Chưa có khung giờ nào" moTa="Thêm khung giờ để khách có thể đặt sân" />}
        />
      )}

      <Modal
        mo={!!dangMo}
        onDong={() => setDangMo(null)}
        tieuDe={dangMo === 'moi' ? 'Thêm khung giờ' : 'Sửa khung giờ'}
        kichCo="sm"
      >
        {dangMo && <FormKhungGio khung={dangMo} onDong={() => setDangMo(null)} />}
      </Modal>
      <HopThoaiXacNhan
        mo={!!canTat}
        tieuDe="Tắt khung giờ?"
        noiDung={`Khung ${canTat?.gioBatDau ?? ''} đang có ${canTat?.soDonSapToi ?? 0} đơn sắp tới. Các đơn này vẫn giữ nguyên, nhưng khách không đặt thêm được khung này nữa.`}
        nhanXacNhan="Tắt khung"
        kieu="nguyHiem"
        dangXuLy={luu.isPending}
        onXacNhan={() => canTat && batTat(canTat, false)}
        onDong={() => setCanTat(null)}
      />
      <HopThoaiXacNhan
        mo={!!canXoa}
        tieuDe="Xóa khung giờ?"
        noiDung={`Khung ${canXoa?.gioBatDau ?? ''} – ${canXoa?.gioKetThuc ?? ''} sẽ bị xóa vĩnh viễn.`}
        nhanXacNhan="Xóa"
        kieu="nguyHiem"
        dangXuLy={xoa.isPending}
        onXacNhan={thucHienXoa}
        onDong={() => setCanXoa(null)}
      />
    </div>
  )
}
