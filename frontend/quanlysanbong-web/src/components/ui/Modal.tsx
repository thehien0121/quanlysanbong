import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

const lopKichCo = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-3xl' }

interface Props {
  mo: boolean
  onDong: () => void
  tieuDe: string
  children: ReactNode
  chanTrang?: ReactNode
  kichCo?: keyof typeof lopKichCo
}

/** Hộp thoại dựa trên <dialog> gốc: có sẵn focus trap, đóng bằng Esc, bấm nền để đóng. */
export function Modal({ mo, onDong, tieuDe, children, chanTrang, kichCo = 'md' }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (mo && !d.open) d.showModal()
    if (!mo && d.open) d.close()
  }, [mo])

  return (
    <dialog
      ref={ref}
      onClose={onDong}
      onClick={(e) => e.target === ref.current && onDong()}
      className={`m-auto w-[calc(100%-2rem)] ${lopKichCo[kichCo]} rounded-xl bg-white p-0 shadow-xl backdrop:bg-slate-900/50`}
    >
      {mo && (
        <div className="flex max-h-[90vh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-900">{tieuDe}</h2>
            <button
              type="button"
              onClick={onDong}
              aria-label="Đóng"
              className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-slate-500"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
          {chanTrang && <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">{chanTrang}</div>}
        </div>
      )}
    </dialog>
  )
}
