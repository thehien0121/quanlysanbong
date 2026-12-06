import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { AnhSan } from '@/components/san/TheSan'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import { ODangTai } from '@/components/ui/ODangTai'
import { useChiTietSanCongKhai } from '@/hooks/useSanCongKhai'
import { KhongTimThay } from '@/pages/TrangLoi'
import { dinhDangTien } from '@/utils/dinhDang'

/** M03 – Chi tiết sân (công khai). */
export function ChiTietSan() {
  const { id } = useParams()
  const { data: san, isLoading, error } = useChiTietSanCongKhai(Number(id))
  const [anhChon, setAnhChon] = useState(0)

  if (isLoading) return <ODangTai chieuCao="h-96" />
  if (error || !san) return <KhongTimThay />

  const anh = san.hinhAnh[anhChon] ?? san.hinhAnh[0]
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav aria-label="Đường dẫn" className="mb-4 text-sm text-slate-600">
        <Link to="/san" className="hover:text-brand-700">
          Sân bóng
        </Link>{' '}
        / <span className="text-slate-900">{san.tenSan}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <AnhSan duongDan={anh?.duongDan ?? null} ten={san.tenSan} className="aspect-[8/5] w-full rounded-xl" />
          {san.hinhAnh.length > 1 && (
            <ul className="mt-3 flex gap-2 overflow-x-auto" aria-label="Ảnh sân">
              {san.hinhAnh.map((h, i) => (
                <li key={h.duongDan}>
                  <button
                    type="button"
                    onClick={() => setAnhChon(i)}
                    aria-label={`Xem ảnh ${i + 1}`}
                    aria-pressed={i === anhChon}
                    className={`block cursor-pointer overflow-hidden rounded-lg ${i === anhChon ? 'ring-2 ring-brand-600' : 'ring-1 ring-slate-300 opacity-80 hover:opacity-100'}`}
                  >
                    <img
                      src={h.duongDan}
                      alt=""
                      width={96}
                      height={64}
                      loading="lazy"
                      className="h-16 w-24 object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{san.tenSan}</h1>
            {san.trangThai === 'BaoTri' && <NhanTrangThai loai="san" trangThai="BaoTri" />}
          </div>
          <p className="text-slate-600">
            {san.loaiSan.tenLoai} · {san.loaiSan.soNguoiMoiDoi} người mỗi đội
          </p>
          <p className="text-3xl font-bold tabular-nums text-brand-700">
            {dinhDangTien(san.giaThue)} <span className="text-base font-normal text-slate-500">/ 90 phút</span>
          </p>
          {san.moTa && <p className="whitespace-pre-line text-slate-700">{san.moTa}</p>}
          {san.trangThai === 'BaoTri' ? (
            <p className="rounded-lg bg-orange-50 px-4 py-3 text-sm text-orange-900">
              Sân đang bảo trì, tạm thời không nhận đặt.
            </p>
          ) : null}
          <Link
            to={`/dat-san?sanId=${san.id}`}
            className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:w-auto"
          >
            Xem lịch &amp; đặt sân
          </Link>
        </div>
      </div>
    </div>
  )
}
