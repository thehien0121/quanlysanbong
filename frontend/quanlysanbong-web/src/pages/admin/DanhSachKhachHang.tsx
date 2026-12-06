import { Search } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { BangDuLieu, type CotBang } from '@/components/ui/BangDuLieu'
import { Input } from '@/components/ui/Input'
import { PhanTrang } from '@/components/ui/PhanTrang'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { useDebounce } from '@/hooks/useDebounce'
import { useDanhSachKhach } from '@/hooks/useKhachHang'
import type { KhachHangQuanLy } from '@/types/khachHang'
import { dinhDangNgayGio } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'

/** M26 – Danh sách khách hàng. */
export function DanhSachKhachHang() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const trang = Math.max(1, Number(params.get('trang')) || 1)
  const [nhap, setNhap] = useState('')
  const tuKhoa = useDebounce(nhap.trim(), 400) || undefined
  const { data, isLoading, error } = useDanhSachKhach(tuKhoa, tuKhoa ? 1 : trang)

  const cot: CotBang<KhachHangQuanLy>[] = [
    { khoa: 'ten', tieuDe: 'Họ tên', hienThi: (k) => <span className="font-medium">{k.hoTen}</span> },
    { khoa: 'sdt', tieuDe: 'Số điện thoại', hienThi: (k) => <span className="tabular-nums">{k.soDienThoai}</span> },
    { khoa: 'email', tieuDe: 'Email', hienThi: (k) => k.email ?? '—' },
    { khoa: 'tk', tieuDe: 'Tài khoản', hienThi: (k) => (k.coTaiKhoan ? 'Có' : 'Vãng lai') },
    { khoa: 'don', tieuDe: 'Số đơn', canPhai: true, hienThi: (k) => k.soDon },
    {
      khoa: 'gan',
      tieuDe: 'Đặt gần nhất',
      hienThi: (k) =>
        k.lanDatGanNhat ? <span className="tabular-nums">{dinhDangNgayGio(k.lanDatGanNhat)}</span> : '—',
    },
  ]

  return (
    <div>
      <TieuDeTrang tieuDe="Khách hàng" moTa="Tra cứu khách theo tên hoặc số điện thoại." />
      <div className="relative mb-4 max-w-md">
        <Input
          nhan="Tìm kiếm"
          placeholder="Tên hoặc số điện thoại"
          value={nhap}
          onChange={(e) => setNhap(e.target.value)}
        />
        <Search className="pointer-events-none absolute right-3 top-[2.4rem] size-4 text-slate-400" aria-hidden />
      </div>
      {error ? (
        <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tải được danh sách khách')}</ThongBao>
      ) : (
        <>
          <BangDuLieu
            cot={cot}
            duLieu={data?.duLieu}
            dangTai={isLoading}
            khoaDong={(k) => k.id}
            onBamDong={(k) => navigate(`/admin/khach-hang/${k.id}`)}
          />
          {data && (
            <PhanTrang
              trang={data.trang}
              kichThuoc={data.kichThuoc}
              tongSo={data.tongSo}
              onDoiTrang={(t) => setParams(t > 1 ? { trang: String(t) } : {}, { replace: true })}
            />
          )}
        </>
      )}
    </div>
  )
}
