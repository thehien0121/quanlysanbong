import { ImageOff, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { BangDuLieu, type CotBang } from '@/components/ui/BangDuLieu'
import { Button } from '@/components/ui/Button'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import { TieuDeTrang } from '@/components/ui/TieuDeTrang'
import { TrangThaiRong } from '@/components/ui/TrangThaiRong'
import { useDebounce } from '@/hooks/useDebounce'
import { useLoaiSanQuanLy } from '@/hooks/useLoaiSan'
import { useDanhSachSanQuanLy } from '@/hooks/useSan'
import type { SanTomTatQuanLy, TrangThaiSan } from '@/types/san'
import { dinhDangTien } from '@/utils/dinhDang'
import { layThongBaoLoi } from '@/utils/loi'

const lopLoc = 'rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm max-sm:min-h-11'

export function DanhSachSan() {
  const navigate = useNavigate()
  const { data: loaiSan } = useLoaiSanQuanLy()
  const [loaiSanId, setLoaiSanId] = useState('')
  const [trangThai, setTrangThai] = useState('')
  const [tuKhoa, setTuKhoa] = useState('')
  const tuKhoaTre = useDebounce(tuKhoa)

  const { data, isPending, isError, error, refetch } = useDanhSachSanQuanLy({
    loaiSanId: loaiSanId ? Number(loaiSanId) : undefined,
    trangThai: (trangThai || undefined) as TrangThaiSan | undefined,
    tuKhoa: tuKhoaTre.trim() || undefined,
  })

  const cot: CotBang<SanTomTatQuanLy>[] = [
    {
      khoa: 'anh',
      tieuDe: 'Ảnh',
      rong: 'w-24',
      hienThi: (s) =>
        s.anhDaiDien ? (
          <img src={s.anhDaiDien} alt="" loading="lazy" className="h-12 w-16 rounded-md object-cover" />
        ) : (
          <span
            className="flex h-12 w-16 items-center justify-center rounded-md bg-slate-100 text-slate-400"
            aria-label="Chưa có ảnh"
          >
            <ImageOff className="size-5" aria-hidden />
          </span>
        ),
    },
    { khoa: 'ten', tieuDe: 'Tên sân', hienThi: (s) => <span className="font-medium">{s.tenSan}</span> },
    { khoa: 'loai', tieuDe: 'Loại sân', hienThi: (s) => s.loaiSan },
    { khoa: 'gia', tieuDe: 'Giá / khung 90’', canPhai: true, hienThi: (s) => dinhDangTien(s.giaThue) },
    { khoa: 'tt', tieuDe: 'Trạng thái', hienThi: (s) => <NhanTrangThai loai="san" trangThai={s.trangThai} /> },
    { khoa: 'soAnh', tieuDe: 'Số ảnh', canPhai: true, hienThi: (s) => s.soAnh },
  ]

  return (
    <div>
      <TieuDeTrang
        tieuDe="Sân"
        moTa="Quản lý danh sách sân, giá thuê và hình ảnh"
        hanhDong={
          <Button icon={Plus} onClick={() => navigate('/admin/san/tao-moi')}>
            Thêm sân
          </Button>
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            aria-label="Tìm theo tên sân"
            placeholder="Tìm theo tên sân…"
            value={tuKhoa}
            onChange={(e) => setTuKhoa(e.target.value)}
            className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-200 max-sm:min-h-11"
          />
        </div>
        <select
          aria-label="Lọc theo loại sân"
          value={loaiSanId}
          onChange={(e) => setLoaiSanId(e.target.value)}
          className={lopLoc}
        >
          <option value="">Mọi loại sân</option>
          {loaiSan?.map((l) => (
            <option key={l.id} value={l.id}>
              {l.tenLoai}
            </option>
          ))}
        </select>
        <select
          aria-label="Lọc theo trạng thái"
          value={trangThai}
          onChange={(e) => setTrangThai(e.target.value)}
          className={lopLoc}
        >
          <option value="">Mọi trạng thái</option>
          <option value="HoatDong">Hoạt động</option>
          <option value="BaoTri">Bảo trì</option>
          <option value="NgungHoatDong">Ngừng hoạt động</option>
        </select>
      </div>

      {isError ? (
        <div className="rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <TrangThaiRong
            tieuDe="Không tải được danh sách"
            moTa={layThongBaoLoi(error)}
            hanhDong={<Button onClick={() => refetch()}>Thử lại</Button>}
          />
        </div>
      ) : (
        <BangDuLieu
          cot={cot}
          duLieu={data}
          dangTai={isPending}
          khoaDong={(s) => s.id}
          onBamDong={(s) => navigate(`/admin/san/${s.id}`)}
          khiRong={<TrangThaiRong tieuDe="Không có sân phù hợp" moTa="Thử đổi bộ lọc hoặc thêm sân mới" />}
        />
      )}
    </div>
  )
}
