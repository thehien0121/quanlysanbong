import { useEffect } from 'react'
import { NhanTrangThai } from '@/components/ui/NhanTrangThai'
import type { DuLieuLuoi, OChon, OLichDto, SanTrongLich } from '@/types/lichSan'
import { dinhDangTien } from '@/utils/dinhDang'
import { OLich } from './OLich'
import { OLichDon } from './OLichDon'

interface Props {
  lich: DuLieuLuoi
  /** 'khach' = chọn ô để đặt; 'quanLy' dành cho step 07 (hiện thông tin đơn trong ô) */
  cheDo: 'khach' | 'quanLy'
  chon: OChon[]
  onBam: (o: OChon) => void
  sanNoiBat?: number
}

export function LuoiLich({ lich, cheDo, chon, onBam, sanNoiBat }: Props) {
  const quanLy = cheDo === 'quanLy'
  /** Vẽ một ô: lịch quản lý cho phép bấm ô trống để chọn và ô đã đặt mở chi tiết đơn. */
  const veO = (
    s: SanTrongLich,
    k: { id: number; gioBatDau: string; gioKetThuc: string },
    o: OLichDto,
    chiTiet = false,
  ) =>
    quanLy && o.trangThai === 'DaDat' && o.datSanId && o.maDon && o.trangThaiDon ? (
      <OLichDon
        datSanId={o.datSanId}
        maDon={o.maDon}
        tenKhach={o.tenKhach ?? ''}
        trangThaiDon={o.trangThaiDon}
        gioBatDau={k.gioBatDau}
        tenSan={s.tenSan}
      />
    ) : (
      <OLich
        chiTiet={chiTiet}
        trangThai={o.trangThai}
        dangChon={dangChon(s.id, k.id)}
        gioBatDau={k.gioBatDau}
        gioKetThuc={k.gioKetThuc}
        tenSan={s.tenSan}
        onBam={() => onBam({ sanId: s.id, khungGioId: k.id })}
      />
    )

  const dangChon = (sanId: number, khungGioId: number) =>
    chon.some((x) => x.sanId === sanId && x.khungGioId === khungGioId)

  useEffect(() => {
    if (sanNoiBat) document.getElementById(`san-${sanNoiBat}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [sanNoiBat, lich.san.length])

  return (
    <>
      {/* Desktop: bảng, cột tên sân dính trái */}
      <div className="hidden overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200 md:block">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">Lịch các sân ngày {lich.ngay}</caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 min-w-44 border-b border-slate-200 bg-slate-50 px-4 py-3 text-left font-semibold text-slate-700"
              >
                Sân
              </th>
              {lich.khungGio.map((k) => (
                <th
                  key={k.id}
                  scope="col"
                  className="border-b border-slate-200 bg-slate-50 px-1.5 py-3 text-center font-semibold tabular-nums text-slate-700"
                >
                  {k.gioBatDau}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lich.san.map((s) => {
              const noiBat = s.id === sanNoiBat
              return (
                <tr key={s.id} id={`san-${s.id}`} className={noiBat ? 'bg-brand-50/60' : undefined}>
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 border-b border-slate-100 px-4 py-2.5 text-left font-normal ${noiBat ? 'bg-brand-50' : 'bg-white'}`}
                  >
                    <p className="font-semibold text-slate-900">{s.tenSan}</p>
                    <p className="text-xs text-slate-600">
                      {s.loaiSan} · {dinhDangTien(s.giaThue)}
                    </p>
                  </th>
                  {s.trangThai === 'BaoTri' && !quanLy ? (
                    <td
                      colSpan={lich.khungGio.length}
                      className="border-b border-slate-100 bg-orange-50 px-3 py-2.5 text-center font-semibold text-orange-900"
                    >
                      Đang bảo trì – tạm thời không nhận đặt
                    </td>
                  ) : (
                    lich.khungGio.map((k) => {
                      const o = s.o.find((x) => x.khungGioId === k.id)
                      return (
                        <td key={k.id} className="border-b border-slate-100 px-1 py-2">
                          {o && veO(s, k, o)}
                        </td>
                      )
                    })
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Điện thoại: mỗi sân một thẻ, lưới 3 cột */}
      <div className="space-y-4 md:hidden">
        {lich.san.map((s) => (
          <section
            key={s.id}
            id={`san-${s.id}-di-dong`}
            aria-label={s.tenSan}
            className={`rounded-xl bg-white p-4 shadow-sm ring-1 ${s.id === sanNoiBat ? 'ring-2 ring-brand-500' : 'ring-slate-200'}`}
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-slate-900">{s.tenSan}</h3>
                <p className="text-xs text-slate-600">
                  {s.loaiSan} · {dinhDangTien(s.giaThue)} / 90 phút
                </p>
              </div>
              {s.trangThai === 'BaoTri' && <NhanTrangThai loai="san" trangThai="BaoTri" />}
            </div>
            {s.trangThai === 'BaoTri' && !quanLy ? (
              <p className="rounded-md bg-orange-50 px-3 py-3 text-center text-sm font-semibold text-orange-900">
                Đang bảo trì – tạm thời không nhận đặt
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {lich.khungGio.map((k) => {
                  const o = s.o.find((x) => x.khungGioId === k.id)
                  return o && <div key={k.id}>{veO(s, k, o, true)}</div>
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  )
}
