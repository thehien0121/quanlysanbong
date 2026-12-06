import type { ButtonHTMLAttributes, ComponentType } from 'react'
import { Spinner } from './Spinner'

type KieuNut = 'chinh' | 'phu' | 'nguyHiem' | 'trong'

const lopTheoKieu: Record<KieuNut, string> = {
  chinh: 'bg-brand-600 text-white hover:bg-brand-700 focus-visible:outline-brand-600',
  phu: 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 focus-visible:outline-slate-500',
  nguyHiem: 'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600',
  trong: 'text-slate-700 hover:bg-slate-100 focus-visible:outline-slate-500',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  kieu?: KieuNut
  kichCo?: 'sm' | 'md'
  dangXuLy?: boolean
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
}

export function Button({
  kieu = 'chinh',
  kichCo = 'md',
  dangXuLy = false,
  icon: Icon,
  disabled,
  className = '',
  children,
  ...props
}: Props) {
  const lopCo = kichCo === 'sm' ? 'px-3 py-1.5 text-sm max-sm:min-h-10' : 'px-4 py-2.5 text-sm max-sm:min-h-11'
  return (
    <button
      type="button"
      disabled={disabled || dangXuLy}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${lopCo} ${lopTheoKieu[kieu]} ${className}`}
      {...props}
    >
      {dangXuLy ? <Spinner className="size-4" /> : Icon && <Icon className="size-4" aria-hidden />}
      {children}
    </button>
  )
}
