import type { ButtonHTMLAttributes } from 'react'
import { Spinner } from './Spinner'

type KieuNut = 'chinh' | 'phu' | 'nguyHiem' | 'trong'

const lopTheoKieu: Record<KieuNut, string> = {
  chinh: 'bg-brand-600 text-white hover:bg-brand-700 focus-visible:outline-brand-600',
  phu: 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 focus-visible:outline-slate-400',
  nguyHiem: 'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600',
  trong: 'text-slate-600 hover:bg-slate-100 focus-visible:outline-slate-400',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  kieu?: KieuNut
  dangXuLy?: boolean
}

export function Button({ kieu = 'chinh', dangXuLy = false, disabled, className = '', children, ...props }: Props) {
  return (
    <button
      type="button"
      disabled={disabled || dangXuLy}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${lopTheoKieu[kieu]} ${className}`}
      {...props}
    >
      {dangXuLy && <Spinner className="size-4" />}
      {children}
    </button>
  )
}
