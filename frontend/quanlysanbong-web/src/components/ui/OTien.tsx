import { useId, type Ref } from 'react'
import { lopO } from './lopO'

const dinhDang = new Intl.NumberFormat('vi-VN')

interface Props {
  nhan: string
  value: number
  onChange: (giaTri: number) => void
  loi?: string
  goiY?: string
  required?: boolean
  disabled?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

/** Ô nhập tiền VNĐ: hiển thị phân cách nghìn (300.000), giá trị là số nguyên. */
export function OTien({ nhan, value, onChange, loi, goiY, required, disabled, ref, className = '' }: Props) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {nhan}
        {required && <span className="text-red-600"> *</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          ref={ref}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={Number.isFinite(value) ? dinhDang.format(value) : ''}
          onChange={(e) => {
            const so = e.target.value.replace(/\D/g, '')
            onChange(so === '' ? 0 : Number(so))
          }}
          aria-invalid={loi ? true : undefined}
          aria-describedby={loi ? `${id}-loi` : undefined}
          className={`${lopO(!!loi)} pr-10 text-right tabular-nums`}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">đ</span>
      </div>
      {goiY && !loi && <p className="mt-1 text-xs text-slate-500">{goiY}</p>}
      {loi && (
        <p id={`${id}-loi`} role="alert" className="mt-1 text-sm text-red-700">
          {loi}
        </p>
      )}
    </div>
  )
}
