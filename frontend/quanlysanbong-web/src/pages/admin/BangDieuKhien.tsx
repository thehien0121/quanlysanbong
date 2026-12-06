import { CalendarCheck, ClipboardList, Clock, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ModalXacNhanCoc } from '@/components/datSan/ModalXacNhanCoc'
import { Button } from '@/components/ui/Button'
import { HopThoaiXacNhan } from '@/components/ui/HopThoaiXacNhan'
import { ODangTai } from '@/components/ui/ODangTai'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { useDanhSachDon, useThaoTacDon } from '@/hooks/useQuanLyDatSan'
import { useThongKeHomNay } from '@/hooks/useThongKeHomNay'
import { useAuthStore } from '@/stores/authStore'
import type { DatSanQuanLyTomTat, ThaoTacDon } from '@/types/datSan'
import { dinhDangNgay, dinhDangTien } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'

/** Giờ bắt đầu của khung sớm nhất, từ chuỗi "17:30–19:00". */
function batDauSomNhat(d: DatSanQuanLyTomTat): Date {
  const [h, p] = d.khungGio[0].slice(0, 5).split(':').map(Number)
  const t = new Date(`${d.ngayDa}T00:00:00`)
  t.setHours(h, p, 0, 0)
  return t
}

function HangDonNhanh({ don, kieu, luc }: { don: DatSanQuanLyTomTat; kieu: 'cho' | 'sapToi'; luc: number }) {
  const thaoTac = useThaoTacDon(don.id)
  const [mo, setMo] = useState<ThaoTacDon | null>(null)
  const chay = (yc: Parameters<typeof thaoTac.mutate>[0], thanhCong: string) =>
    thaoTac.mutate(yc, {
      onSuccess: () => {
        setMo(null)
        toast.success(thanhCong)
      },
      onError: (e) => {
        setMo(null)
        toast.error(layThongBaoLoi(e))
      },
    })
  // Nhận sân từ 30 phút trước giờ bắt đầu (BR14); server vẫn kiểm tra lại
  const duGioNhan = luc >= batDauSomNhat(don).getTime() - 30 * 60_000

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <Link to={`/admin/dat-san/${don.id}`} className="font-semibold tabular-nums text-brand-700 hover:underline">
            {don.maDon}
          </Link>
          <span className="text-sm">{don.tenKhach}</span>
        </p>
        <p className="text-sm tabular-nums text-slate-600">
          {don.tenSan} · {dinhDangNgay(don.ngayDa)} · {don.khungGio.join(', ')}
        </p>
      </div>
      <div className="flex gap-2">
        {kieu === 'cho' ? (
          <>
            <Button kichCo="sm" onClick={() => setMo('XacNhan')}>
              Xác nhận
            </Button>
            <Button kichCo="sm" kieu="phu" onClick={() => setMo('TuChoi')}>
              Từ chối
            </Button>
          </>
        ) : (
          <Button
            kichCo="sm"
            onClick={() => setMo('NhanSan')}
            disabled={!duGioNhan}
            title={duGioNhan ? undefined : 'Chỉ nhận sân từ 30 phút trước giờ bắt đầu'}
          >
            Nhận sân
          </Button>
        )}
      </div>
      <ModalXacNhanCoc
        mo={mo === 'XacNhan'}
        maDon={don.maDon}
        tongTien={don.tongTien}
        dangXuLy={thaoTac.isPending}
        onXacNhan={(tienCoc) => chay({ loai: 'XacNhan', tienCoc }, 'Đã xác nhận đơn')}
        onDong={() => setMo(null)}
      />
      <HopThoaiXacNhan
        mo={mo === 'TuChoi'}
        tieuDe="Từ chối đơn"
        noiDung={`Từ chối đơn ${don.maDon}? Khách sẽ nhận email kèm lý do.`}
        nhanXacNhan="Từ chối"
        kieu="nguyHiem"
        yeuCauLyDo
        dangXuLy={thaoTac.isPending}
        onXacNhan={(lyDo) => chay({ loai: 'TuChoi', lyDo }, 'Đã từ chối đơn')}
        onDong={() => setMo(null)}
      />
      <HopThoaiXacNhan
        mo={mo === 'NhanSan'}
        tieuDe="Nhận sân"
        noiDung={`Ghi nhận khách của đơn ${don.maDon} đã đến nhận sân?`}
        nhanXacNhan="Nhận sân"
        dangXuLy={thaoTac.isPending}
        onXacNhan={() => chay({ loai: 'NhanSan' }, 'Đã ghi nhận nhận sân')}
        onDong={() => setMo(null)}
      />
    </li>
  )
}

function The({ icon: Icon, nhan, giaTri, phu }: { icon: typeof Clock; nhan: string; giaTri: string; phu?: string }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-brand-100 text-brand-800">
          <Icon className="size-5" aria-hidden />
        </span>
        <p className="text-sm text-slate-600">{nhan}</p>
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">{giaTri}</p>
      {phu && <p className="text-xs text-slate-600">{phu}</p>}
    </div>
  )
}

/** M20 – Bảng điều khiển: số liệu hôm nay, đơn cần xử lý, đơn sắp tới giờ. */
export function BangDieuKhien() {
  const nguoiDung = useAuthStore((s) => s.nguoiDung)
  const { data: tk, isLoading, error, dataUpdatedAt } = useThongKeHomNay()
  const { data: cho } = useDanhSachDon({ trangThai: ['ChoXacNhan'], sapXep: 'ngayDa', kichThuoc: 8 }, true)

  if (isLoading) return <ODangTai chieuCao="h-64" />
  if (error || !tk) return <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tải được số liệu hôm nay')}</ThongBao>

  const soDonHomNay = Object.values(tk.soDonTheoTrangThai).reduce((a, b) => a + b, 0)
  return (
    <div className="space-y-6">
      <TieuDeTrang
        tieuDe="Bảng điều khiển"
        moTa={`Xin chào ${nguoiDung?.hoTen ?? ''} – số liệu tự cập nhật mỗi phút.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <The icon={ClipboardList} nhan="Chờ xác nhận" giaTri={String(tk.soDonChoXacNhan)} phu="Tất cả các ngày" />
        <The
          icon={CalendarCheck}
          nhan="Đơn hôm nay"
          giaTri={String(soDonHomNay)}
          phu={`${tk.soDonTheoTrangThai.DaXacNhan} đã xác nhận · ${tk.soDonTheoTrangThai.DaNhanSan} đang đá`}
        />
        <The icon={Clock} nhan="Khung đã đặt hôm nay" giaTri={`${tk.soKhungDaDatHomNay}/${tk.tongKhungHomNay}`} />
        <The icon={Wallet} nhan="Doanh thu hôm nay" giaTri={dinhDangTien(tk.doanhThuHomNay)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200" aria-labelledby="can-xu-ly">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="can-xu-ly" className="font-semibold text-slate-900">
              Cần xử lý
            </h2>
            <Link
              to="/admin/dat-san?trangThai=ChoXacNhan&sapXep=ngayDa"
              className="text-sm font-medium text-brand-700 hover:underline"
            >
              Xem tất cả
            </Link>
          </div>
          {!cho?.duLieu.length ? (
            <p className="py-6 text-center text-sm text-slate-600">Không có đơn nào đang chờ xác nhận.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {cho.duLieu.map((d) => (
                <HangDonNhanh key={d.id} don={d} kieu="cho" luc={dataUpdatedAt} />
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200" aria-labelledby="sap-toi">
          <h2 id="sap-toi" className="mb-2 font-semibold text-slate-900">
            Sắp tới giờ (hôm nay)
          </h2>
          {!tk.donSapToi.length ? (
            <p className="py-6 text-center text-sm text-slate-600">
              Hôm nay chưa có đơn đã xác nhận nào đang chờ nhận sân.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {tk.donSapToi.map((d) => (
                <HangDonNhanh key={d.id} don={d} kieu="sapToi" luc={dataUpdatedAt} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
