import { useId, type InputHTMLAttributes, type Ref } from 'react'
import { lopO } from './lopO'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  nhan: string
  loi?: string
  goiY?: string
  ref?: Ref<HTMLInputElement>
}

/** Ô nhập có nhãn và thông báo lỗi – dùng trực tiếp với register() của React Hook Form. */
export function Input({ nhan, loi, goiY, className = '', ref, ...props }: Props) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {nhan}
        {props.required && <span className="text-red-600"> *</span>}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={loi ? true : undefined}
        aria-describedby={loi ? `${id}-loi` : goiY ? `${id}-goi-y` : undefined}
        className={lopO(!!loi)}
        {...props}
      />
      {goiY && !loi && (
        <p id={`${id}-goi-y`} className="mt-1 text-xs text-slate-500">
          {goiY}
        </p>
      )}
      {loi && (
        <p id={`${id}-loi`} role="alert" className="mt-1 text-sm text-red-700">
          {loi}
        </p>
      )}
    </div>
  )
}
