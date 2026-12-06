import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { LuoiLich } from '@/components/lich/LuoiLich'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ODangTai } from '@/components/ui/ODangTai'
import { OTien } from '@/components/ui/OTien'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useLichQuanLy, useTaoDonTaiQuay } from '@/hooks/useQuanLyDatSan'
import { useLuaChonLich } from '@/hooks/useLuaChonLich'
import type { OChon } from '@/types/lichSan'
import { dinhDangNgay, dinhDangTien } from '@/utils/dinhDang'
import { gamLoiVaoForm, layThongBaoLoi, maTrangThaiLoi } from '@/utils/loi'
import { OGoiYKhach } from './OGoiYKhach'

interface Props {
  /** Điền sẵn từ lịch sân (M21) hoặc URL */
  khoiTao?: { ngay: string; sanId?: number; chon?: OChon[] }
  homNay: string
  onXong?: () => void
}

type Loi = Partial<Record<'hoTen' | 'soDienThoai' | 'email' | 'tienCoc' | 'lich', string>>

/** M24 – Đặt tại quầy: khách → lịch → tiền cọc. */
export function FormDatTaiQuay({ khoiTao, homNay, onXong }: Props) {
  const navigate = useNavigate()
  const tao = useTaoDonTaiQuay()
  const [sdt, setSdt] = useState('')
  const [hoTen, setHoTen] = useState('')
  const [email, setEmail] = useState('')
  const [ngay, setNgay] = useState(khoiTao?.ngay ?? homNay)
  const [sanId, setSanId] = useState<number | undefined>(khoiTao?.sanId)
  const [tienCoc, setTienCoc] = useState(0)
  const [ghiChu, setGhiChu] = useState('')
  const [loi, setLoi] = useState<Loi>({})
  const { chon, bam, xoaHet } = useLuaChonLich(khoiTao?.chon ?? [])
  const { data: lich, isLoading } = useLichQuanLy(ngay)

  const san = lich?.san.find((s) => s.id === sanId)
  const luoiMotSan = lich && san ? { ...lich, san: [san] } : undefined
  const tong = (san?.giaThue ?? 0) * chon.length

  const gui = () => {
    const l: Loi = {}
    if (hoTen.trim().length < 2) l.hoTen = 'Vui lòng nhập họ tên (ít nhất 2 ký tự)'
    if (!/^0\d{9}$/.test(sdt)) l.soDienThoai = 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0'
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) l.email = 'Email không hợp lệ'
    if (!sanId || chon.length === 0) l.lich = 'Vui lòng chọn sân và ít nhất một khung giờ'
    if (tienCoc > tong) l.tienCoc = 'Tiền cọc không được lớn hơn tổng tiền'
    else if (tienCoc % 1000 !== 0) l.tienCoc = 'Tiền cọc phải là bội số của 1.000 đ'
    setLoi(l)
    if (Object.keys(l).length > 0 || !sanId) return

    tao.mutate(
      {
        hoTen: hoTen.trim(),
        soDienThoai: sdt,
        email: email.trim() || undefined,
        sanId,
        ngayDa: ngay,
        khungGioIds: chon.map((c) => c.khungGioId),
        tienCoc,
        ghiChu: ghiChu.trim() || undefined,
      },
      {
        onSuccess: (don) => {
          toast.success(`Đã tạo đơn ${don.maDon}`)
          if (don.tenKhacVoiHoSo)
            toast.info(`SĐT này đã thuộc khách “${don.khachHang.hoTen}”, đơn dùng tên trong hồ sơ cũ`)
          onXong?.()
          navigate(`/admin/dat-san/${don.id}`)
        },
        onError: (e) => {
          if (
            !gamLoiVaoForm<{ hoTen: string; soDienThoai: string; email: string; tienCoc: string }>(e, (ten, loiForm) =>
              setLoi((cu) => ({ ...cu, [ten]: loiForm.message })),
            )
          )
            toast.error(layThongBaoLoi(e))
          if (maTrangThaiLoi(e) === 409) xoaHet() // lịch đã tải lại: bỏ chọn ô trùng
        },
      },
    )
  }

  return (
    <div className="space-y-6">
      <section
        className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
        aria-labelledby="buoc-khach"
      >
        <h2 id="buoc-khach" className="font-semibold text-slate-900">
          1. Thông tin khách
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <OGoiYKhach
            value={sdt}
            onChange={setSdt}
            loi={loi.soDienThoai}
            onChon={(k) => {
              setSdt(k.soDienThoai)
              setHoTen(k.hoTen)
              setEmail(k.email ?? '')
            }}
          />
          <Input
            nhan="Họ và tên"
            required
            value={hoTen}
            onChange={(e) => setHoTen(e.target.value)}
            loi={loi.hoTen}
            maxLength={100}
          />
          <Input
            nhan="Email (không bắt buộc)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            loi={loi.email}
            maxLength={100}
            className="sm:col-span-2"
          />
        </div>
      </section>

      <section
        className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
        aria-labelledby="buoc-lich"
      >
        <h2 id="buoc-lich" className="font-semibold text-slate-900">
          2. Chọn sân và khung giờ
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="quay-ngay" className="mb-1.5 block text-sm font-medium text-slate-700">
              Ngày đá
            </label>
            <input
              id="quay-ngay"
              type="date"
              min={homNay}
              value={ngay}
              onChange={(e) => {
                if (!e.target.value) return
                setNgay(e.target.value)
                xoaHet()
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-brand-600"
            />
          </div>
          <Select
            nhan="Sân"
            value={sanId ?? ''}
            onChange={(e) => {
              setSanId(e.target.value ? Number(e.target.value) : undefined)
              xoaHet()
            }}
          >
            <option value="">— Chọn sân —</option>
            {lich?.san.map((s) => (
              <option key={s.id} value={s.id}>
                {s.tenSan} · {s.loaiSan} · {dinhDangTien(s.giaThue)}
              </option>
            ))}
          </Select>
        </div>
        {isLoading ? (
          <ODangTai chieuCao="h-24" />
        ) : luoiMotSan ? (
          <LuoiLich lich={luoiMotSan} cheDo="khach" chon={chon} onBam={bam} />
        ) : (
          <p className="text-sm text-slate-600">Chọn sân để xem các khung giờ.</p>
        )}
        {loi.lich && (
          <p role="alert" className="text-sm text-red-700">
            {loi.lich}
          </p>
        )}
      </section>

      <section className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200" aria-labelledby="buoc-coc">
        <h2 id="buoc-coc" className="font-semibold text-slate-900">
          3. Tiền cọc và ghi chú
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <OTien
            nhan="Tiền cọc đã nhận"
            value={tienCoc}
            onChange={setTienCoc}
            loi={loi.tienCoc}
            goiY="Nhập 0 nếu chưa nhận cọc"
          />
          <Textarea
            nhan="Ghi chú"
            value={ghiChu}
            onChange={(e) => setGhiChu(e.target.value)}
            maxLength={255}
            doDai={ghiChu.length}
            rows={2}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-700">
            {san ? (
              <>
                {san.tenSan} · {dinhDangNgay(ngay)} · {chon.length} khung ·{' '}
              </>
            ) : null}
            Tổng tiền <strong className="text-lg tabular-nums text-brand-700">{dinhDangTien(tong)}</strong>
          </p>
          <Button onClick={gui} dangXuLy={tao.isPending}>
            Tạo đơn
          </Button>
        </div>
      </section>
    </div>
  )
}
