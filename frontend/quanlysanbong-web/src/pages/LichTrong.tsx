import { addDays, format, parseISO } from 'date-fns'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { ModalXacNhanDatSan } from '@/components/datSan/ModalXacNhanDatSan'
import { ChonNgay } from '@/components/lich/ChonNgay'
import { ChuThichLich } from '@/components/lich/ChuThichLich'
import { LuoiLich } from '@/components/lich/LuoiLich'
import { TomTatDatSan } from '@/components/lich/TomTatDatSan'
import { Button } from '@/components/ui/Button'
import { ODangTai } from '@/components/ui/ODangTai'
import { Select } from '@/components/ui/Select'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useCauHinhCongKhai } from '@/hooks/useCauHinhCongKhai'
import { useLichSan } from '@/hooks/useLichSan'
import { useLoaiSanCongKhai } from '@/hooks/useLoaiSan'
import { useTaoDon } from '@/hooks/useDatSan'
import { useLuaChonLich } from '@/hooks/useLuaChonLich'
import { useAuthStore } from '@/stores/authStore'
import { VAI_TRO } from '@/types/api'
import { docLuaChonTam, luuLuaChonTam, xoaLuaChonTam } from '@/utils/luaChonTam'
import { layThongBaoLoi, maTrangThaiLoi } from '@/utils/loi'

const dang = (d: Date) => format(d, 'yyyy-MM-dd')

/** M04 – Lịch trống: lưới sân × khung giờ, chọn ô để đặt. */
export function LichTrong() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { data: cauHinh } = useCauHinhCongKhai()
  const { data: loaiSan } = useLoaiSanCongKhai()
  const nguoiDung = useAuthStore((s) => s.nguoiDung)
  const taoDon = useTaoDon()
  const [moModal, setMoModal] = useState(false)

  const [homNay] = useState(() => dang(new Date()))
  const ngayToiDa = dang(addDays(parseISO(homNay), cauHinh?.soNgayDatTruocToiDa ?? 14))
  const ngayUrl = params.get('ngay') ?? homNay
  const ngay = ngayUrl < homNay ? homNay : ngayUrl > ngayToiDa ? ngayToiDa : ngayUrl
  const { chon, bam, bo, giu, xoaHet } = useLuaChonLich(docLuaChonTam(ngay))
  const loaiSanId = params.get('loaiSanId') ? Number(params.get('loaiSanId')) : undefined
  const sanNoiBat = params.get('sanId') ? Number(params.get('sanId')) : undefined

  const { data: lich, isLoading, error } = useLichSan(ngay, loaiSanId)

  const capNhatUrl = (kv: Record<string, string | undefined>) => {
    const moi = new URLSearchParams(params)
    for (const [k, v] of Object.entries(kv)) {
      if (v) moi.set(k, v)
      else moi.delete(k)
    }
    setParams(moi, { replace: true })
  }
  const doiNgay = (n: string) => {
    xoaHet() // một đơn chỉ đặt trong một ngày
    capNhatUrl({ ngay: n })
  }

  // Ô đang chọn bị người khác đặt mất (hoặc đã qua giờ) → tự bỏ chọn kèm toast
  const khoiTaoRoi = useRef(0)
  useEffect(() => {
    if (!lich || lich.ngay !== ngay || chon.length === 0) return
    const conTrong = (o: { sanId: number; khungGioId: number }) =>
      lich.san.find((s) => s.id === o.sanId)?.o.find((x) => x.khungGioId === o.khungGioId)?.trangThai === 'Trong'
    const mat = chon.filter((o) => !conTrong(o)).length
    if (mat > 0 && khoiTaoRoi.current !== mat + chon.length) {
      khoiTaoRoi.current = mat + chon.length
      toast.warning(`${mat} khung giờ bạn chọn vừa có người đặt, đã bỏ chọn`)
      giu(conTrong)
    }
  }, [lich, ngay, chon, giu])

  const sanDangChon = lich?.san.find((s) => s.id === chon[0]?.sanId)
  const khungDangChon = (lich?.khungGio ?? [])
    .filter((k) => chon.some((c) => c.khungGioId === k.id))
    .sort((a, b) => a.gioBatDau.localeCompare(b.gioBatDau))
  const laKhach = nguoiDung?.vaiTro.includes(VAI_TRO.KhachHang) ?? false

  // Đã đọc xong lựa chọn tạm (nếu có) thì xóa, tránh khôi phục lại ở lần sau
  useEffect(() => xoaLuaChonTam(), [])

  const tiepTuc = () => {
    if (!nguoiDung) {
      luuLuaChonTam(ngay, chon)
      const quayLai = `/dat-san?${new URLSearchParams({ ...(loaiSanId ? { loaiSanId: String(loaiSanId) } : {}), ngay }).toString()}`
      navigate(`/dang-nhap?quayLai=${encodeURIComponent(quayLai)}`)
      return
    }
    setMoModal(true)
  }

  const xacNhan = (ghiChu: string) => {
    if (!sanDangChon) return
    taoDon.mutate(
      { sanId: sanDangChon.id, ngayDa: ngay, khungGioIds: chon.map((c) => c.khungGioId), ghiChu: ghiChu || undefined },
      {
        onSuccess: (don) => {
          xoaHet()
          setMoModal(false)
          navigate(`/dat-san/thanh-cong/${don.id}`)
        },
        onError: (loi) => {
          setMoModal(false) // lưới tự tải lại; ô bị trùng tự bỏ chọn, ô còn lại được giữ
          const thongBao = layThongBaoLoi(loi, 'Không đặt được sân, vui lòng thử lại')
          if (maTrangThaiLoi(loi) === 400 && thongBao.includes('đơn chờ xác nhận'))
            toast.error(thongBao, {
              action: { label: 'Xem đơn đang chờ', onClick: () => navigate('/tai-khoan/don-dat?tab=cho-xac-nhan') },
            })
          else toast.error(thongBao)
        },
      },
    )
  }

  return (
    <div className={`mx-auto max-w-6xl px-4 py-8 ${chon.length ? 'max-md:pb-48' : ''}`}>
      <TieuDeTrang tieuDe="Lịch trống" moTa="Chọn ngày, rồi bấm vào các khung giờ còn trống của một sân để đặt." />
      <div className="space-y-4">
        <ChonNgay ngay={ngay} homNay={homNay} ngayToiDa={ngayToiDa} onDoi={doiNgay} />
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="o-ngay" className="mb-1.5 block text-sm font-medium text-slate-700">
              Hoặc chọn ngày khác
            </label>
            <input
              id="o-ngay"
              type="date"
              min={homNay}
              max={ngayToiDa}
              value={ngay}
              onChange={(e) => e.target.value && doiNgay(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-brand-600"
            />
          </div>
          <Select
            nhan="Loại sân"
            value={loaiSanId ?? ''}
            onChange={(e) => {
              xoaHet()
              capNhatUrl({ loaiSanId: e.target.value || undefined })
            }}
            className="min-w-44"
          >
            <option value="">Tất cả</option>
            {loaiSan?.map((l) => (
              <option key={l.id} value={l.id}>
                {l.tenLoai}
              </option>
            ))}
          </Select>
        </div>
        <ChuThichLich />

        {isLoading ? (
          <ODangTai chieuCao="h-64" />
        ) : error ? (
          <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tải được lịch sân')}</ThongBao>
        ) : !lich || lich.san.length === 0 ? (
          <TrangThaiRong tieuDe="Không có sân phù hợp" moTa="Thử chọn loại sân khác." />
        ) : lich.khungGio.length === 0 ? (
          <TrangThaiRong tieuDe="Chưa có khung giờ nào" moTa="Vui lòng quay lại sau." />
        ) : (
          <>
            <LuoiLich lich={lich} cheDo="khach" chon={chon} onBam={bam} sanNoiBat={sanNoiBat} />
            <TomTatDatSan
              san={sanDangChon}
              ngay={ngay}
              khungGio={lich.khungGio}
              chon={chon}
              onBo={bo}
              hanhDong={(coChon) =>
                nguoiDung && !laKhach ? (
                  <Link
                    to={`/admin/dat-san/tao-moi?${new URLSearchParams({ ngay, ...(sanDangChon ? { sanId: String(sanDangChon.id) } : {}), khung: chon.map((c) => c.khungGioId).join(',') }).toString()}`}
                    aria-disabled={!coChon}
                    className={`inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 max-sm:min-h-11 ${coChon ? '' : 'pointer-events-none opacity-60'}`}
                  >
                    Đặt tại quầy
                  </Link>
                ) : (
                  <Button onClick={tiepTuc} disabled={!coChon}>
                    Tiếp tục đặt sân
                  </Button>
                )
              }
            />
            <ModalXacNhanDatSan
              mo={moModal}
              san={sanDangChon}
              ngay={ngay}
              khungs={khungDangChon}
              dangXuLy={taoDon.isPending}
              onXacNhan={xacNhan}
              onDong={() => setMoModal(false)}
            />
          </>
        )}
      </div>
    </div>
  )
}
