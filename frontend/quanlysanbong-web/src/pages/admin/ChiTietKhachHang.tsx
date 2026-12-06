import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { BangDuLieu, type CotBang } from '@/components/ui/BangDuLieu'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import { ODangTai } from '@/components/ui/ODangTai'
import { PhanTrang } from '@/components/ui/PhanTrang'
import { ThongBao } from '@/components/ui/ThongBao'
import { useChiTietKhach } from '@/hooks/useKhachHang'
import type { DatSanQuanLyTomTat } from '@/types/datSan'
import { dinhDangNgay, dinhDangTien } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'

/** M26 – Chi tiết khách hàng + lịch sử đơn. */
export function ChiTietKhachHang() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const [trang, setTrang] = useState(1)
  const { data: k, isLoading, error } = useChiTietKhach(id, trang)
  if (isLoading) return <ODangTai chieuCao="h-96" />
  if (error || !k) return <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tìm thấy khách hàng')}</ThongBao>

  const cot: CotBang<DatSanQuanLyTomTat>[] = [
    { khoa: 'ma', tieuDe: 'Mã đơn', hienThi: (d) => <span className="font-semibold tabular-nums">{d.maDon}</span> },
    { khoa: 'san', tieuDe: 'Sân', hienThi: (d) => d.tenSan },
    {
      khoa: 'ngay',
      tieuDe: 'Ngày đá / Khung',
      hienThi: (d) => (
        <>
          <p className="tabular-nums">{dinhDangNgay(d.ngayDa)}</p>
          <p className="text-xs tabular-nums text-slate-600">{d.khungGio.join(', ')}</p>
        </>
      ),
    },
    { khoa: 'tong', tieuDe: 'Tổng tiền', canPhai: true, hienThi: (d) => dinhDangTien(d.tongTien) },
    { khoa: 'tt', tieuDe: 'Trạng thái', hienThi: (d) => <NhanTrangThai loai="datSan" trangThai={d.trangThai} /> },
  ]
  const so = [
    { nhan: 'Tổng đơn', gia: k.thongKe.tongDon },
    { nhan: 'Hoàn thành', gia: k.thongKe.hoanThanh },
    { nhan: 'Đã hủy', gia: k.thongKe.daHuy },
    { nhan: 'Không đến', gia: k.thongKe.khongDen },
  ]

  return (
    <div>
      <Link
        to="/admin/khach-hang"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-brand-700"
      >
        <ArrowLeft className="size-4" aria-hidden /> Danh sách khách
      </Link>
      <h1 className="text-2xl font-bold text-slate-900">{k.hoTen}</h1>
      <p className="mb-5 text-sm text-slate-600">
        <span className="tabular-nums">{k.soDienThoai}</span>
        {k.email && <> · {k.email}</>} · {k.coTaiKhoan ? 'Có tài khoản' : 'Khách vãng lai'} · Khách từ{' '}
        {dinhDangNgay(k.ngayTao)}
      </p>
      <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {so.map((s) => (
          <div key={s.nhan} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <dt className="text-sm text-slate-600">{s.nhan}</dt>
            <dd className="text-2xl font-bold tabular-nums text-slate-900">{s.gia}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mb-3 font-semibold text-slate-900">Lịch sử đơn</h2>
      <BangDuLieu
        cot={cot}
        duLieu={k.don.duLieu}
        khoaDong={(d) => d.id}
        onBamDong={(d) => navigate(`/admin/dat-san/${d.id}`)}
      />
      <PhanTrang trang={k.don.trang} kichThuoc={k.don.kichThuoc} tongSo={k.don.tongSo} onDoiTrang={setTrang} />
    </div>
  )
}
