import { ClipboardList } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { TheDon } from '@/components/datSan/TheDon'
import { ODangTai } from '@/components/ui/ODangTai'
import { PhanTrang } from '@/components/ui/PhanTrang'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useDonCuaToi } from '@/hooks/useDatSan'
import type { TrangThaiDatSan } from '@/types/datSan'
import { layThongBaoLoi } from '@/utils/loi'

const KICH_THUOC = 10

const TAB: { khoa: string; nhan: string; trangThai?: TrangThaiDatSan[] }[] = [
  { khoa: 'tat-ca', nhan: 'Tất cả' },
  { khoa: 'cho-xac-nhan', nhan: 'Chờ xác nhận', trangThai: ['ChoXacNhan'] },
  { khoa: 'da-xac-nhan', nhan: 'Đã xác nhận', trangThai: ['DaXacNhan'] },
  { khoa: 'da-nhan-san', nhan: 'Đã nhận sân', trangThai: ['DaNhanSan'] },
  { khoa: 'hoan-thanh', nhan: 'Hoàn thành', trangThai: ['HoanThanh'] },
  { khoa: 'da-huy', nhan: 'Đã hủy / Không đến', trangThai: ['DaHuy', 'KhongDen'] },
]

/** M06 – Đơn của tôi. */
export function DonCuaToi() {
  const [params, setParams] = useSearchParams()
  const tab = TAB.find((t) => t.khoa === params.get('tab')) ?? TAB[0]
  const trang = Math.max(1, Number(params.get('trang')) || 1)
  const { data, isLoading, error, isFetching } = useDonCuaToi({
    trangThai: tab.trangThai,
    trang,
    kichThuoc: KICH_THUOC,
  })

  const doi = (kv: Record<string, string | undefined>) => {
    const moi = new URLSearchParams(params)
    for (const [k, v] of Object.entries(kv)) {
      if (v) moi.set(k, v)
      else moi.delete(k)
    }
    setParams(moi, { replace: true })
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <TieuDeTrang tieuDe="Đơn của tôi" moTa="Theo dõi và quản lý các đơn đặt sân." />
      <div role="tablist" aria-label="Lọc theo trạng thái" className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1">
        {TAB.map((t) => (
          <button
            key={t.khoa}
            type="button"
            role="tab"
            aria-selected={t.khoa === tab.khoa}
            onClick={() => doi({ tab: t.khoa === 'tat-ca' ? undefined : t.khoa, trang: undefined })}
            className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 max-sm:min-h-11 ${t.khoa === tab.khoa ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'}`}
          >
            {t.nhan}
          </button>
        ))}
      </div>

      {isLoading ? (
        <ODangTai />
      ) : error ? (
        <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tải được danh sách đơn')}</ThongBao>
      ) : !data?.duLieu.length ? (
        <TrangThaiRong
          icon={ClipboardList}
          tieuDe="Chưa có đơn nào"
          moTa={
            tab.khoa === 'tat-ca'
              ? 'Hãy chọn sân và khung giờ để đặt đơn đầu tiên.'
              : 'Không có đơn nào ở trạng thái này.'
          }
          hanhDong={
            <Link
              to="/dat-san"
              className="inline-flex rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Đặt sân ngay
            </Link>
          }
        />
      ) : (
        <div className={`space-y-3 ${isFetching ? 'opacity-70' : ''}`}>
          {data.duLieu.map((d) => (
            <TheDon key={d.id} don={d} den={`/tai-khoan/don-dat/${d.id}`} />
          ))}
          <PhanTrang
            trang={data.trang}
            kichThuoc={data.kichThuoc}
            tongSo={data.tongSo}
            onDoiTrang={(t) => doi({ trang: t > 1 ? String(t) : undefined })}
          />
        </div>
      )}
    </div>
  )
}
