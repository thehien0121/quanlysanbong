import { addDays, format, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { FormDatTaiQuay } from '@/components/datSan/FormDatTaiQuay'
import { ChuThichLich } from '@/components/lich/ChuThichLich'
import { LuoiLich } from '@/components/lich/LuoiLich'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { ODangTai } from '@/components/ui/ODangTai'
import { Select } from '@/components/ui/Select'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useLoaiSanCongKhai } from '@/hooks/useLoaiSan'
import { useLichQuanLy } from '@/hooks/useQuanLyDatSan'
import { useLuaChonLich } from '@/hooks/useLuaChonLich'
import { dinhDangNgay } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'

const dang = (d: Date) => format(d, 'yyyy-MM-dd')

const CHU_THICH_DON = [
  { nhan: 'Chờ xác nhận', lop: 'bg-amber-100' },
  { nhan: 'Đã xác nhận', lop: 'bg-blue-100' },
  { nhan: 'Đã nhận sân', lop: 'bg-violet-100' },
  { nhan: 'Hoàn thành', lop: 'bg-brand-100' },
  { nhan: 'Không đến', lop: 'bg-red-100' },
]

/** M21 – Lịch sân (nhân viên): xem mọi ngày, bấm ô đã đặt mở đơn, chọn ô trống để đặt tại quầy. */
export function LichSanQuanLy() {
  const [params, setParams] = useSearchParams()
  const [homNay] = useState(() => dang(new Date()))
  const ngay = params.get('ngay') ?? homNay
  const loaiSanId = params.get('loaiSanId') ? Number(params.get('loaiSanId')) : undefined
  const { data: loaiSan } = useLoaiSanCongKhai()
  const { data: lich, isLoading, error } = useLichQuanLy(ngay, loaiSanId)
  const { chon, bam, xoaHet } = useLuaChonLich()
  const [moDat, setMoDat] = useState(false)

  const doi = (kv: Record<string, string | undefined>) => {
    const moi = new URLSearchParams(params)
    for (const [k, v] of Object.entries(kv)) {
      if (v) moi.set(k, v)
      else moi.delete(k)
    }
    setParams(moi, { replace: true })
    xoaHet()
  }
  const lech = (n: number) => doi({ ngay: dang(addDays(parseISO(ngay), n)) })

  return (
    <div>
      <TieuDeTrang
        tieuDe="Lịch sân"
        moTa={format(parseISO(ngay), 'EEEE, dd/MM/yyyy', { locale: vi })}
        hanhDong={
          <Button icon={Plus} disabled={chon.length === 0} onClick={() => setMoDat(true)}>
            Đặt tại quầy{chon.length > 0 && ` (${chon.length} khung)`}
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="flex items-center gap-2">
          <Button kieu="phu" onClick={() => lech(-1)} aria-label="Ngày trước">
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
          <input
            type="date"
            aria-label="Chọn ngày"
            value={ngay}
            onChange={(e) => e.target.value && doi({ ngay: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-brand-600"
          />
          <Button kieu="phu" onClick={() => lech(1)} aria-label="Ngày sau">
            <ChevronRight className="size-4" aria-hidden />
          </Button>
          <Button kieu="trong" onClick={() => doi({ ngay: undefined })} disabled={ngay === homNay}>
            Hôm nay
          </Button>
        </div>
        <Select
          nhan="Loại sân"
          value={loaiSanId ?? ''}
          onChange={(e) => doi({ loaiSanId: e.target.value || undefined })}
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

      <div className="mb-4 space-y-2">
        <ChuThichLich />
        <ul
          className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700"
          aria-label="Màu ô đã đặt theo trạng thái đơn"
        >
          {CHU_THICH_DON.map((c) => (
            <li key={c.nhan} className="flex items-center gap-2">
              <span className={`size-4 rounded ${c.lop}`} />
              {c.nhan}
            </li>
          ))}
        </ul>
      </div>

      {isLoading ? (
        <ODangTai chieuCao="h-64" />
      ) : error ? (
        <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tải được lịch sân')}</ThongBao>
      ) : !lich || lich.san.length === 0 ? (
        <TrangThaiRong tieuDe="Không có sân phù hợp" />
      ) : (
        <LuoiLich lich={lich} cheDo="quanLy" chon={chon} onBam={bam} />
      )}

      <Modal mo={moDat} onDong={() => setMoDat(false)} tieuDe={`Đặt tại quầy – ${dinhDangNgay(ngay)}`} kichCo="lg">
        {moDat && (
          <FormDatTaiQuay
            homNay={homNay}
            khoiTao={{ ngay, sanId: chon[0]?.sanId, chon }}
            onXong={() => {
              setMoDat(false)
              xoaHet()
            }}
          />
        )}
      </Modal>
    </div>
  )
}
