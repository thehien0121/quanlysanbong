import { Ban, CheckCircle2, LogIn, Receipt, UserX, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { ModalThanhToan } from '@/components/hoaDon/ModalThanhToan'
import { HopThoaiXacNhan } from '@/components/ui/HopThoaiXacNhan'
import { useThanhToan } from '@/hooks/useHoaDon'
import { useThaoTacDon, type YeuCauThaoTac } from '@/hooks/useQuanLyDatSan'
import type { DatSanChiTiet, ThaoTacDon } from '@/types/datSan'
import { layThongBaoLoi } from '@/utils/loi'
import { ModalXacNhanCoc } from './ModalXacNhanCoc'

const THONG_BAO_THANH_CONG: Record<Exclude<ThaoTacDon, 'ThanhToan'>, string> = {
  XacNhan: 'Đã xác nhận đơn',
  TuChoi: 'Đã từ chối đơn',
  NhanSan: 'Đã ghi nhận nhận sân',
  KhongDen: 'Đã ghi nhận khách không đến',
  Huy: 'Đã hủy đơn',
}

/** Thanh thao tác của đơn: chỉ hiện nút mà server cho phép (`thaoTacHopLe`). */
export function ThanhThaoTacDon({ don }: { don: DatSanChiTiet }) {
  const [dangMo, setDangMo] = useState<ThaoTacDon | null>(null)
  const thaoTac = useThaoTacDon(don.id)
  const thanhToan = useThanhToan(don.id)
  const navigate = useNavigate()
  const co = (t: ThaoTacDon) => don.thaoTacHopLe.includes(t)

  const chay = (yc: YeuCauThaoTac) =>
    thaoTac.mutate(yc, {
      onSuccess: () => {
        setDangMo(null)
        toast.success(THONG_BAO_THANH_CONG[yc.loai])
      },
      onError: (e) => {
        setDangMo(null)
        toast.error(layThongBaoLoi(e))
      },
    })
  const dong = () => setDangMo(null)

  if (don.thaoTacHopLe.length === 0) return <p className="text-sm text-slate-600">Đơn này không còn thao tác nào.</p>

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {co('XacNhan') && (
          <Button icon={CheckCircle2} onClick={() => setDangMo('XacNhan')}>
            Xác nhận
          </Button>
        )}
        {co('NhanSan') && (
          <Button icon={LogIn} onClick={() => setDangMo('NhanSan')}>
            Nhận sân
          </Button>
        )}
        {co('ThanhToan') && (
          <Button icon={Receipt} onClick={() => setDangMo('ThanhToan')}>
            Thanh toán
          </Button>
        )}
        {co('TuChoi') && (
          <Button kieu="phu" icon={XCircle} onClick={() => setDangMo('TuChoi')}>
            Từ chối
          </Button>
        )}
        {co('KhongDen') && (
          <Button kieu="phu" icon={UserX} onClick={() => setDangMo('KhongDen')}>
            Không đến
          </Button>
        )}
        {co('Huy') && (
          <Button kieu="nguyHiem" icon={Ban} onClick={() => setDangMo('Huy')}>
            Hủy đơn
          </Button>
        )}
      </div>

      <ModalThanhToan
        mo={dangMo === 'ThanhToan'}
        maDon={don.maDon}
        tongTien={don.tongTien}
        tienCoc={don.tienCoc}
        dangXuLy={thanhToan.isPending}
        onXacNhan={(hinhThucThanhToan, ghiChu) =>
          thanhToan.mutate(
            { hinhThucThanhToan, ghiChu: ghiChu || undefined },
            {
              onSuccess: (hd) => {
                setDangMo(null)
                toast.success(`Đã lập hóa đơn ${hd.maHoaDon}`)
                navigate(`/admin/hoa-don/${hd.id}?in=1`)
              },
              onError: (e) => {
                setDangMo(null)
                toast.error(layThongBaoLoi(e))
              },
            },
          )
        }
        onDong={dong}
      />
      <ModalXacNhanCoc
        mo={dangMo === 'XacNhan'}
        maDon={don.maDon}
        tongTien={don.tongTien}
        dangXuLy={thaoTac.isPending}
        onXacNhan={(tienCoc) => chay({ loai: 'XacNhan', tienCoc })}
        onDong={dong}
      />
      <HopThoaiXacNhan
        mo={dangMo === 'TuChoi'}
        tieuDe="Từ chối đơn"
        noiDung={`Từ chối đơn ${don.maDon}? Khung giờ sẽ được trả lại và khách nhận email kèm lý do.`}
        nhanXacNhan="Từ chối"
        kieu="nguyHiem"
        yeuCauLyDo
        dangXuLy={thaoTac.isPending}
        onXacNhan={(lyDo) => chay({ loai: 'TuChoi', lyDo })}
        onDong={dong}
      />
      <HopThoaiXacNhan
        mo={dangMo === 'Huy'}
        tieuDe="Hủy đơn"
        noiDung={`Hủy đơn ${don.maDon}? Nhân viên được hủy bất kể thời hạn; khách nhận email kèm lý do.`}
        nhanXacNhan="Hủy đơn"
        kieu="nguyHiem"
        yeuCauLyDo
        dangXuLy={thaoTac.isPending}
        onXacNhan={(lyDo) => chay({ loai: 'Huy', lyDo })}
        onDong={dong}
      />
      <HopThoaiXacNhan
        mo={dangMo === 'NhanSan'}
        tieuDe="Nhận sân"
        noiDung={`Ghi nhận khách của đơn ${don.maDon} đã đến nhận sân?`}
        nhanXacNhan="Nhận sân"
        dangXuLy={thaoTac.isPending}
        onXacNhan={() => chay({ loai: 'NhanSan' })}
        onDong={dong}
      />
      <HopThoaiXacNhan
        mo={dangMo === 'KhongDen'}
        tieuDe="Khách không đến"
        noiDung={`Ghi nhận khách của đơn ${don.maDon} không đến? Khung giờ vẫn được giữ như đã đặt.`}
        nhanXacNhan="Ghi nhận không đến"
        kieu="nguyHiem"
        dangXuLy={thaoTac.isPending}
        onXacNhan={() => chay({ loai: 'KhongDen' })}
        onDong={dong}
      />
    </>
  )
}
