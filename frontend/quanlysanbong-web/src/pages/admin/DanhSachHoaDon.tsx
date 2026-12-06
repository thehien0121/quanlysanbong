import { Printer, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { BangDuLieu, type CotBang } from '@/components/ui/BangDuLieu'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PhanTrang } from '@/components/ui/PhanTrang'
import { Select } from '@/components/ui/Select'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { useDebounce } from '@/hooks/useDebounce'
import { useDanhSachHoaDon } from '@/hooks/useHoaDon'
import type { HinhThucThanhToan } from '@/types/datSan'
import type { HoaDonTomTat } from '@/types/hoaDon'
import { dinhDangNgayGio, dinhDangTien } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'
import { NHAN_HINH_THUC } from '@/utils/trangThai'

const KICH_THUOC = 15

/** Danh sách hóa đơn: đối soát cuối ngày (lọc theo ngày, hình thức; tổng cộng ở chân bảng). */
export function DanhSachHoaDon() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tuNgay = params.get('tuNgay') ?? undefined
  const denNgay = params.get('denNgay') ?? undefined
  const hinhThuc = (params.get('hinhThuc') as HinhThucThanhToan | null) ?? undefined
  const trang = Math.max(1, Number(params.get('trang')) || 1)
  const [nhap, setNhap] = useState(params.get('tuKhoa') ?? '')
  const tuKhoa = useDebounce(nhap.trim(), 400) || undefined
  const { data, isLoading, error } = useDanhSachHoaDon({
    tuNgay,
    denNgay,
    hinhThuc,
    tuKhoa,
    trang,
    kichThuoc: KICH_THUOC,
  })

  const doi = (kv: Record<string, string | undefined>) => {
    const moi = new URLSearchParams(params)
    for (const [k, v] of Object.entries(kv)) {
      if (v) moi.set(k, v)
      else moi.delete(k)
    }
    if (!('trang' in kv)) moi.delete('trang')
    setParams(moi, { replace: true })
  }
  const tuKhoaUrl = params.get('tuKhoa') ?? undefined
  useEffect(() => {
    if (tuKhoa !== tuKhoaUrl) doi({ tuKhoa })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy khi từ khóa đã debounce đổi
  }, [tuKhoa])

  const cot: CotBang<HoaDonTomTat>[] = [
    { khoa: 'hd', tieuDe: 'Mã HĐ', hienThi: (h) => <span className="font-semibold tabular-nums">{h.maHoaDon}</span> },
    { khoa: 'don', tieuDe: 'Mã đơn', hienThi: (h) => <span className="tabular-nums">{h.maDon}</span> },
    {
      khoa: 'khach',
      tieuDe: 'Khách',
      hienThi: (h) => (
        <>
          <p className="font-medium">{h.tenKhach}</p>
          <p className="text-xs tabular-nums text-slate-600">{h.soDienThoai}</p>
        </>
      ),
    },
    {
      khoa: 'ngay',
      tieuDe: 'Ngày lập',
      hienThi: (h) => <span className="tabular-nums">{dinhDangNgayGio(h.ngayLap)}</span>,
    },
    { khoa: 'tong', tieuDe: 'Tổng', canPhai: true, hienThi: (h) => dinhDangTien(h.tongTien) },
    { khoa: 'coc', tieuDe: 'Cọc', canPhai: true, hienThi: (h) => dinhDangTien(h.tienCoc) },
    {
      khoa: 'thu',
      tieuDe: 'Đã thu',
      canPhai: true,
      hienThi: (h) => <span className="font-semibold">{dinhDangTien(h.soTienThanhToan)}</span>,
    },
    { khoa: 'ht', tieuDe: 'Hình thức', hienThi: (h) => NHAN_HINH_THUC[h.hinhThucThanhToan] },
    { khoa: 'nv', tieuDe: 'NV lập', hienThi: (h) => h.nhanVien },
    {
      khoa: 'in',
      tieuDe: '',
      hienThi: (h) => (
        <Button
          kichCo="sm"
          kieu="phu"
          icon={Printer}
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/admin/hoa-don/${h.id}?in=1`)
          }}
          aria-label={`In hóa đơn ${h.maHoaDon}`}
        >
          In
        </Button>
      ),
    },
  ]

  return (
    <div>
      <TieuDeTrang tieuDe="Hóa đơn" moTa="Đối soát thu tiền theo ngày và hình thức thanh toán." />
      <div className="mb-4 grid gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          nhan="Tìm kiếm"
          placeholder="Mã HĐ, mã đơn, tên, SĐT"
          value={nhap}
          onChange={(e) => setNhap(e.target.value)}
          className="lg:col-span-2"
        />
        <Input
          nhan="Từ ngày"
          type="date"
          value={tuNgay ?? ''}
          onChange={(e) => doi({ tuNgay: e.target.value || undefined })}
        />
        <Input
          nhan="Đến ngày"
          type="date"
          value={denNgay ?? ''}
          onChange={(e) => doi({ denNgay: e.target.value || undefined })}
        />
        <div className="flex items-end gap-2">
          <Select
            nhan="Hình thức"
            value={hinhThuc ?? ''}
            onChange={(e) => doi({ hinhThuc: e.target.value || undefined })}
            className="flex-1"
          >
            <option value="">Tất cả</option>
            <option value="TienMat">Tiền mặt</option>
            <option value="ChuyenKhoan">Chuyển khoản</option>
          </Select>
          {(tuNgay || denNgay || hinhThuc || tuKhoa) && (
            <Button
              kieu="trong"
              icon={X}
              aria-label="Xóa lọc"
              onClick={() => {
                setNhap('')
                setParams({}, { replace: true })
              }}
            />
          )}
        </div>
      </div>

      {error ? (
        <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tải được danh sách hóa đơn')}</ThongBao>
      ) : (
        <>
          <BangDuLieu
            cot={cot}
            duLieu={data?.duLieu}
            dangTai={isLoading}
            khoaDong={(h) => h.id}
            onBamDong={(h) => navigate(`/admin/dat-san/${h.datSanId}`)}
          />
          {data && (
            <>
              <dl className="mt-3 flex flex-wrap justify-end gap-x-8 gap-y-1 rounded-xl bg-white px-4 py-3 text-sm tabular-nums shadow-sm ring-1 ring-slate-200">
                <div>
                  <dt className="inline text-slate-600">Số hóa đơn: </dt>
                  <dd className="inline font-semibold">{data.tongSo}</dd>
                </div>
                <div>
                  <dt className="inline text-slate-600">Tổng: </dt>
                  <dd className="inline font-semibold">{dinhDangTien(data.tongCongTongTien)}</dd>
                </div>
                <div>
                  <dt className="inline text-slate-600">Cọc: </dt>
                  <dd className="inline font-semibold">{dinhDangTien(data.tongCongTienCoc)}</dd>
                </div>
                <div>
                  <dt className="inline text-slate-600">Đã thu: </dt>
                  <dd className="inline text-base font-bold text-brand-700">{dinhDangTien(data.tongCongDaThu)}</dd>
                </div>
              </dl>
              <PhanTrang
                trang={data.trang}
                kichThuoc={data.kichThuoc}
                tongSo={data.tongSo}
                onDoiTrang={(t) => doi({ trang: String(t) })}
              />
            </>
          )}
        </>
      )}
    </div>
  )
}
