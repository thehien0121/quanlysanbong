import { format, parseISO } from 'date-fns'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { thongKeApi } from '@/api/thongKeApi'
import { BieuDoDoanhThu } from '@/components/thongKe/BieuDoDoanhThu'
import { BieuDoKhungGio } from '@/components/thongKe/BieuDoKhungGio'
import { BieuDoTheoSan } from '@/components/thongKe/BieuDoTheoSan'
import { BieuDoTrangThai } from '@/components/thongKe/BieuDoTrangThai'
import { BoLocKhoangNgay } from '@/components/thongKe/BoLocKhoangNgay'
import { khoangMacDinh } from '@/components/thongKe/khoangNgay'
import { TheKpi } from '@/components/thongKe/TheKpi'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { useDoanhThuTheoNgay, useTheoKhungGio, useTheoSan, useTongQuan } from '@/hooks/useThongKe'
import type { KhoangNgay } from '@/types/thongKe'
import { dinhDangTien } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'
import { taiFileTuResponse } from '@/utils/taiFile'

const pt = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')}%`

/** M32 – Thống kê (Admin): khoảng ngày nằm trên URL để chia sẻ/giữ khi tải lại. */
export function ThongKe() {
  const [params, setParams] = useSearchParams()
  const [homNay] = useState(() => new Date())
  const macDinh = khoangMacDinh(homNay)
  const khoang: KhoangNgay = {
    tuNgay: params.get('tuNgay') ?? macDinh.tuNgay,
    denNgay: params.get('denNgay') ?? macDinh.denNgay,
  }
  const [dangXuat, setDangXuat] = useState(false)

  const tq = useTongQuan(khoang)
  const ngay = useDoanhThuTheoNgay(khoang)
  const san = useTheoSan(khoang)
  const khung = useTheoKhungGio(khoang)

  const doi = (k: KhoangNgay) => setParams({ tuNgay: k.tuNgay, denNgay: k.denNgay }, { replace: true })
  const xuat = async () => {
    setDangXuat(true)
    try {
      taiFileTuResponse(await thongKeApi.xuatExcel(khoang), `ThongKe_${khoang.tuNgay}_${khoang.denNgay}.xlsx`)
    } catch (e) {
      toast.error(layThongBaoLoi(e, 'Không xuất được file Excel'))
    } finally {
      setDangXuat(false)
    }
  }
  const t = tq.data

  return (
    <div>
      <TieuDeTrang
        tieuDe="Thống kê"
        moTa={`Từ ${format(parseISO(khoang.tuNgay), 'dd/MM/yyyy')} đến ${format(parseISO(khoang.denNgay), 'dd/MM/yyyy')}`}
      />
      <BoLocKhoangNgay khoang={khoang} homNay={homNay} onDoi={doi} onXuatExcel={xuat} dangXuat={dangXuat} />
      {tq.error && (
        <div className="mb-4">
          <ThongBao loai="loi">{layThongBaoLoi(tq.error, 'Không tải được thống kê')}</ThongBao>
        </div>
      )}

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TheKpi
          nhan="Doanh thu"
          giaTri={t ? dinhDangTien(t.doanhThu) : '—'}
          soSanh={t ? t.soSanhKyTruoc.doanhThu : undefined}
        />
        <TheKpi
          nhan="Số đơn"
          giaTri={t ? String(t.soDon) : '—'}
          phu={
            t
              ? `${t.soDonTheoNguon.Online} online · ${t.soDonTheoNguon.TaiQuay} tại quầy · ${t.soKhachMoi} khách mới`
              : undefined
          }
        />
        <TheKpi nhan="Tỷ lệ lấp đầy" giaTri={t ? pt(t.tyLeLapDay) : '—'} phu="Khung đã đặt / tổng khung hiện có" />
        <TheKpi nhan="Tỷ lệ hủy" giaTri={t ? pt(t.tyLeHuy) : '—'} phu="Đơn hủy + không đến / tổng đơn" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="xl:col-span-2">
          <BieuDoDoanhThu du={ngay.data} dangTai={ngay.isLoading} />
        </div>
        <BieuDoTheoSan du={san.data} dangTai={san.isLoading} />
        <div className="space-y-5">
          <BieuDoKhungGio du={khung.data} dangTai={khung.isLoading} />
          <BieuDoTrangThai du={t?.soDonTheoTrangThai} dangTai={tq.isLoading} />
        </div>
      </div>
    </div>
  )
}
