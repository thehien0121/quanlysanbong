import { Plus, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { BangDuLieu, type CotBang } from '@/components/ui/BangDuLieu'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import { PhanTrang } from '@/components/ui/PhanTrang'
import { Select } from '@/components/ui/Select'
import { ThongBao } from '@/components/ui/ThongBao'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { useDebounce } from '@/hooks/useDebounce'
import { useDanhSachDon } from '@/hooks/useQuanLyDatSan'
import { useDanhSachSanCongKhai } from '@/hooks/useSanCongKhai'
import type { DatSanQuanLyTomTat, NguonDat, TrangThaiDatSan } from '@/types/datSan'
import { dinhDangNgay, dinhDangNgayGio, dinhDangTien } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'
import { NHAN_DAT_SAN, NHAN_NGUON_DAT } from '@/utils/trangThai'

const KICH_THUOC = 15
const TAT_CA_TRANG_THAI = Object.keys(NHAN_DAT_SAN) as TrangThaiDatSan[]

/** M22 – Danh sách đơn đặt sân (bộ lọc nằm trên URL nên reload vẫn giữ). */
export function DanhSachDon() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { data: san } = useDanhSachSanCongKhai()

  const trangThai = params.getAll('trangThai').filter((t): t is TrangThaiDatSan => t in NHAN_DAT_SAN)
  const nguonDat = (params.get('nguonDat') as NguonDat | null) ?? undefined
  const sanId = params.get('sanId') ? Number(params.get('sanId')) : undefined
  const tuNgay = params.get('tuNgay') ?? undefined
  const denNgay = params.get('denNgay') ?? undefined
  const trang = Math.max(1, Number(params.get('trang')) || 1)
  const sapXep = params.get('sapXep') === 'ngayDa' ? 'ngayDa' : 'ngayTao'

  const [tuKhoaNhap, setTuKhoaNhap] = useState(params.get('tuKhoa') ?? '')
  const tuKhoa = useDebounce(tuKhoaNhap.trim(), 400) || undefined
  const dangLoc = !!(trangThai.length || nguonDat || sanId || tuNgay || denNgay || tuKhoa)

  const { data, isLoading, error, isFetching } = useDanhSachDon({
    trangThai: trangThai.length ? trangThai : undefined,
    nguonDat,
    sanId,
    tuNgay,
    denNgay,
    tuKhoa,
    sapXep,
    trang,
    kichThuoc: KICH_THUOC,
  })

  const doi = (kv: Record<string, string | string[] | undefined>) => {
    const moi = new URLSearchParams(params)
    for (const [k, v] of Object.entries(kv)) {
      moi.delete(k)
      for (const g of Array.isArray(v) ? v : v ? [v] : []) moi.append(k, g)
    }
    if (!('trang' in kv)) moi.delete('trang')
    setParams(moi, { replace: true })
  }
  // Đồng bộ ô tìm kiếm (đã debounce) lên URL khi người dùng gõ xong
  const tuKhoaUrl = params.get('tuKhoa') ?? undefined
  useEffect(() => {
    if (tuKhoa !== tuKhoaUrl) doi({ tuKhoa })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy khi từ khóa đã debounce đổi
  }, [tuKhoa])

  const cot: CotBang<DatSanQuanLyTomTat>[] = [
    { khoa: 'ma', tieuDe: 'Mã đơn', hienThi: (d) => <span className="font-semibold tabular-nums">{d.maDon}</span> },
    {
      khoa: 'khach',
      tieuDe: 'Khách',
      hienThi: (d) => (
        <>
          <p className="font-medium">{d.tenKhach}</p>
          <p className="text-xs tabular-nums text-slate-600">{d.soDienThoai}</p>
        </>
      ),
    },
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
    { khoa: 'coc', tieuDe: 'Cọc', canPhai: true, hienThi: (d) => (d.tienCoc ? dinhDangTien(d.tienCoc) : '—') },
    { khoa: 'nguon', tieuDe: 'Nguồn', hienThi: (d) => NHAN_NGUON_DAT[d.nguonDat] },
    { khoa: 'tt', tieuDe: 'Trạng thái', hienThi: (d) => <NhanTrangThai loai="datSan" trangThai={d.trangThai} /> },
    {
      khoa: 'tao',
      tieuDe: 'Ngày tạo',
      hienThi: (d) => <span className="tabular-nums text-slate-600">{dinhDangNgayGio(d.ngayTao)}</span>,
    },
  ]

  const bamTrangThai = (t: TrangThaiDatSan) =>
    doi({ trangThai: trangThai.includes(t) ? trangThai.filter((x) => x !== t) : [...trangThai, t] })

  return (
    <div>
      <TieuDeTrang
        tieuDe="Đơn đặt sân"
        hanhDong={
          <Button icon={Plus} onClick={() => navigate('/admin/dat-san/tao-moi')}>
            Đặt tại quầy
          </Button>
        }
      />

      <div className="mb-4 space-y-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Input
              nhan="Tìm kiếm"
              placeholder="Mã đơn, số điện thoại hoặc tên khách"
              value={tuKhoaNhap}
              onChange={(e) => setTuKhoaNhap(e.target.value)}
            />
            <Search className="pointer-events-none absolute right-3 top-[2.4rem] size-4 text-slate-400" aria-hidden />
          </div>
          <Input
            nhan="Từ ngày đá"
            type="date"
            value={tuNgay ?? ''}
            onChange={(e) => doi({ tuNgay: e.target.value || undefined })}
          />
          <Input
            nhan="Đến ngày đá"
            type="date"
            value={denNgay ?? ''}
            onChange={(e) => doi({ denNgay: e.target.value || undefined })}
          />
          <Select nhan="Sân" value={sanId ?? ''} onChange={(e) => doi({ sanId: e.target.value || undefined })}>
            <option value="">Tất cả</option>
            {san?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.tenSan}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-slate-700">Trạng thái</legend>
            <div className="flex flex-wrap gap-2">
              {TAT_CA_TRANG_THAI.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={trangThai.includes(t)}
                  onClick={() => bamTrangThai(t)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand-600 ${trangThai.includes(t) ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'}`}
                >
                  {NHAN_DAT_SAN[t].nhan}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-end gap-3">
            <Select
              nhan="Nguồn"
              value={nguonDat ?? ''}
              onChange={(e) => doi({ nguonDat: e.target.value || undefined })}
            >
              <option value="">Tất cả</option>
              <option value="Online">Online</option>
              <option value="TaiQuay">Tại quầy</option>
            </Select>
            <Select
              nhan="Sắp xếp"
              value={sapXep}
              onChange={(e) => doi({ sapXep: e.target.value === 'ngayDa' ? 'ngayDa' : undefined })}
            >
              <option value="ngayTao">Mới tạo trước</option>
              <option value="ngayDa">Gần giờ đá trước</option>
            </Select>
            {dangLoc && (
              <Button
                kieu="trong"
                icon={X}
                onClick={() => {
                  setTuKhoaNhap('')
                  setParams({}, { replace: true })
                }}
              >
                Xóa lọc
              </Button>
            )}
          </div>
        </div>
      </div>

      {error ? (
        <ThongBao loai="loi">{layThongBaoLoi(error, 'Không tải được danh sách đơn')}</ThongBao>
      ) : (
        <div className={isFetching && !isLoading ? 'opacity-70' : ''}>
          <BangDuLieu
            cot={cot}
            duLieu={data?.duLieu}
            dangTai={isLoading}
            khoaDong={(d) => d.id}
            onBamDong={(d) => navigate(`/admin/dat-san/${d.id}`)}
          />
          {data && (
            <PhanTrang
              trang={data.trang}
              kichThuoc={data.kichThuoc}
              tongSo={data.tongSo}
              onDoiTrang={(t) => doi({ trang: String(t) })}
            />
          )}
        </div>
      )}
    </div>
  )
}
