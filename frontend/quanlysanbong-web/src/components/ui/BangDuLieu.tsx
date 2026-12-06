import type { ReactNode } from 'react'
import { TrangThaiRong } from './TrangThaiRong'

export interface CotBang<T> {
  khoa: string
  tieuDe: string
  hienThi: (dong: T) => ReactNode
  canPhai?: boolean
  /** Lớp độ rộng, VD "w-32" */
  rong?: string
}

interface Props<T> {
  cot: CotBang<T>[]
  duLieu: T[] | undefined
  dangTai?: boolean
  khoaDong: (dong: T) => string | number
  onBamDong?: (dong: T) => void
  khiRong?: ReactNode
}

/** Bảng dữ liệu: cuộn ngang khi hẹp, có skeleton khi đang tải và trạng thái rỗng. */
export function BangDuLieu<T>({ cot, duLieu, dangTai, khoaDong, onBamDong, khiRong }: Props<T>) {
  const rong = !dangTai && (duLieu?.length ?? 0) === 0
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <div className="overflow-x-auto">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <tr>
              {cot.map((c) => (
                <th key={c.khoa} scope="col" className={`px-4 py-3 ${c.canPhai ? 'text-right' : ''} ${c.rong ?? ''}`}>
                  {c.tieuDe}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {dangTai &&
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i} aria-hidden>
                  {cot.map((c) => (
                    <td key={c.khoa} className="px-4 py-3.5">
                      <div className="h-4 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
                    </td>
                  ))}
                </tr>
              ))}
            {!dangTai &&
              duLieu?.map((dong) => (
                <tr
                  key={khoaDong(dong)}
                  onClick={onBamDong ? () => onBamDong(dong) : undefined}
                  className={onBamDong ? 'cursor-pointer hover:bg-slate-50' : undefined}
                >
                  {cot.map((c) => (
                    <td
                      key={c.khoa}
                      className={`px-4 py-3 text-slate-800 ${c.canPhai ? 'text-right tabular-nums' : ''}`}
                    >
                      {c.hienThi(dong)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {dangTai && (
        <span className="sr-only" role="status">
          Đang tải…
        </span>
      )}
      {rong && (khiRong ?? <TrangThaiRong tieuDe="Chưa có dữ liệu" />)}
    </div>
  )
}
