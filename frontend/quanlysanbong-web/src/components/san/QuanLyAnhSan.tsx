import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { HopThoaiXacNhan } from '@/components/ui/HopThoaiXacNhan'
import { useDatAnhDaiDien, useSapXepAnh, useThemAnhSan, useXoaAnhSan } from '@/hooks/useSan'
import type { HinhAnhSan } from '@/types/san'
import { layThongBaoLoi } from '@/utils/loi'

const DUNG_LUONG_TOI_DA = 2 * 1024 * 1024
const SO_ANH_TOI_DA = 10
const KIEU_HOP_LE = ['image/jpeg', 'image/png', 'image/webp']

/** Kiểm tra sơ bộ ở client để báo sớm; server vẫn kiểm tra lại (kể cả chữ ký file). */
function kiemTraTep(tep: File[], soAnhHienCo: number): { hopLe: File[]; loi: string[] } {
  const loi: string[] = []
  const hopLe: File[] = []
  for (const t of tep) {
    if (!KIEU_HOP_LE.includes(t.type)) loi.push(`“${t.name}” không đúng định dạng (JPG, PNG, WEBP)`)
    else if (t.size > DUNG_LUONG_TOI_DA) loi.push(`“${t.name}” vượt quá 2 MB`)
    else hopLe.push(t)
  }
  if (soAnhHienCo + hopLe.length > SO_ANH_TOI_DA) {
    loi.push(`Mỗi sân tối đa ${SO_ANH_TOI_DA} ảnh (hiện có ${soAnhHienCo})`)
    return { hopLe: [], loi }
  }
  return { hopLe, loi }
}

export function QuanLyAnhSan({ sanId, hinhAnh }: { sanId: number; hinhAnh: HinhAnhSan[] }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [keoVao, setKeoVao] = useState(false)
  const [tienTrinh, setTienTrinh] = useState<number | null>(null)
  const [canXoa, setCanXoa] = useState<HinhAnhSan | null>(null)
  const them = useThemAnhSan(sanId)
  const datDaiDien = useDatAnhDaiDien(sanId)
  const sapXep = useSapXepAnh(sanId)
  const xoa = useXoaAnhSan(sanId)

  const tai = async (danhSach: FileList | File[]) => {
    const { hopLe, loi } = kiemTraTep(Array.from(danhSach), hinhAnh.length)
    loi.forEach((l) => toast.error(l))
    if (hopLe.length === 0) return
    setTienTrinh(0)
    try {
      await them.mutateAsync({ tep: hopLe, tienTrinh: setTienTrinh })
      toast.success(`Đã tải lên ${hopLe.length} ảnh`)
    } catch (e) {
      toast.error(layThongBaoLoi(e))
    } finally {
      setTienTrinh(null)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const khiTha = (e: DragEvent) => {
    e.preventDefault()
    setKeoVao(false)
    void tai(e.dataTransfer.files)
  }

  const doiViTri = async (viTri: number, huong: -1 | 1) => {
    const ids = hinhAnh.map((a) => a.id)
    ;[ids[viTri], ids[viTri + huong]] = [ids[viTri + huong], ids[viTri]]
    try {
      await sapXep.mutateAsync(ids)
    } catch (e) {
      toast.error(layThongBaoLoi(e))
    }
  }

  const chay = async (viec: () => Promise<unknown>, thanhCong: string) => {
    try {
      await viec()
      toast.success(thanhCong)
    } catch (e) {
      toast.error(layThongBaoLoi(e))
    }
  }

  return (
    <section aria-labelledby="tieu-de-anh" className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-center justify-between gap-2">
        <h2 id="tieu-de-anh" className="text-lg font-semibold text-slate-900">
          Hình ảnh ({hinhAnh.length}/{SO_ANH_TOI_DA})
        </h2>
        <Button
          kieu="phu"
          kichCo="sm"
          icon={ImagePlus}
          onClick={() => inputRef.current?.click()}
          disabled={tienTrinh !== null}
        >
          Chọn ảnh
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp"
        className="sr-only"
        aria-label="Chọn ảnh sân để tải lên"
        onChange={(e) => e.target.files && void tai(e.target.files)}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setKeoVao(true)
        }}
        onDragLeave={() => setKeoVao(false)}
        onDrop={khiTha}
        className={`mt-4 rounded-lg border-2 border-dashed px-4 py-6 text-center text-sm ${
          keoVao ? 'border-brand-600 bg-brand-50 text-brand-900' : 'border-slate-300 text-slate-600'
        }`}
      >
        {tienTrinh !== null ? (
          <div role="status" aria-live="polite">
            <p>Đang tải lên… {tienTrinh}%</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full bg-brand-600 transition-all" style={{ width: `${tienTrinh}%` }} />
            </div>
          </div>
        ) : (
          <p>Kéo thả ảnh vào đây hoặc bấm “Chọn ảnh”. JPG, PNG, WEBP – tối đa 2 MB/ảnh.</p>
        )}
      </div>

      {hinhAnh.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {hinhAnh.map((a, i) => (
            <li key={a.id} className="overflow-hidden rounded-lg ring-1 ring-slate-200">
              <div className="relative aspect-4/3 bg-slate-100">
                <img src={a.duongDan} alt={`Ảnh sân ${i + 1}`} loading="lazy" className="size-full object-cover" />
                {a.laAnhDaiDien && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                    <Star className="size-3" aria-hidden /> Đại diện
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 p-1.5">
                <div className="flex">
                  <Button
                    kieu="trong"
                    kichCo="sm"
                    aria-label="Chuyển ảnh sang trái"
                    disabled={i === 0}
                    onClick={() => doiViTri(i, -1)}
                  >
                    <ArrowLeft className="size-4" aria-hidden />
                  </Button>
                  <Button
                    kieu="trong"
                    kichCo="sm"
                    aria-label="Chuyển ảnh sang phải"
                    disabled={i === hinhAnh.length - 1}
                    onClick={() => doiViTri(i, 1)}
                  >
                    <ArrowRight className="size-4" aria-hidden />
                  </Button>
                </div>
                <div className="flex">
                  {!a.laAnhDaiDien && (
                    <Button
                      kieu="trong"
                      kichCo="sm"
                      aria-label="Đặt làm ảnh đại diện"
                      title="Đặt làm ảnh đại diện"
                      onClick={() => chay(() => datDaiDien.mutateAsync(a.id), 'Đã đặt ảnh đại diện')}
                    >
                      <Star className="size-4" aria-hidden />
                    </Button>
                  )}
                  <Button
                    kieu="trong"
                    kichCo="sm"
                    className="text-red-700"
                    aria-label="Xóa ảnh"
                    onClick={() => setCanXoa(a)}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <HopThoaiXacNhan
        mo={!!canXoa}
        tieuDe="Xóa ảnh?"
        noiDung="Ảnh sẽ bị xóa vĩnh viễn khỏi sân này."
        nhanXacNhan="Xóa ảnh"
        kieu="nguyHiem"
        dangXuLy={xoa.isPending}
        onXacNhan={async () => {
          if (canXoa) await chay(() => xoa.mutateAsync(canXoa.id), 'Đã xóa ảnh')
          setCanXoa(null)
        }}
        onDong={() => setCanXoa(null)}
      />
    </section>
  )
}
