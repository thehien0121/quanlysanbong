import { SearchX } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { TheSan } from '@/components/san/TheSan'
import { ODangTai } from '@/components/ui/ODangTai'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useLoaiSanCongKhai } from '@/hooks/useLoaiSan'
import { useDanhSachSanCongKhai } from '@/hooks/useSanCongKhai'
import { layThongBaoLoi } from '@/utils/loi'

/** M02 – Danh sách sân (công khai). */
export function DanhSachSanKhach() {
  const [params, setParams] = useSearchParams()
  const loaiSanId = params.get('loaiSanId') ? Number(params.get('loaiSanId')) : undefined
  const { data: loaiSan } = useLoaiSanCongKhai()
  const { data: san, isLoading, error } = useDanhSachSanCongKhai(loaiSanId)

  const chonLoai = (id?: number) => setParams(id ? { loaiSanId: String(id) } : {}, { replace: true })
  const tab = (id: number | undefined, nhan: string) => (
    <button
      key={nhan}
      type="button"
      role="tab"
      aria-selected={loaiSanId === id}
      onClick={() => chonLoai(id)}
      className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 max-sm:min-h-11 ${loaiSanId === id ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'}`}
    >
      {nhan}
    </button>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <TieuDeTrang tieuDe="Sân bóng" moTa="Chọn sân phù hợp rồi xem lịch trống để đặt." />
      <div role="tablist" aria-label="Lọc theo loại sân" className="mb-6 flex flex-wrap gap-2">
        {tab(undefined, 'Tất cả')}
        {loaiSan?.map((l) => tab(l.id, l.tenLoai))}
      </div>
      {isLoading ? (
        <ODangTai />
      ) : error ? (
        <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tải được danh sách sân')}</ThongBao>
      ) : !san?.length ? (
        <TrangThaiRong icon={SearchX} tieuDe="Chưa có sân nào" moTa="Thử chọn loại sân khác." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {san.map((s) => (
            <TheSan key={s.id} san={s} />
          ))}
        </div>
      )}
    </div>
  )
}
