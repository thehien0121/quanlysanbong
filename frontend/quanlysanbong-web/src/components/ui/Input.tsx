import { useId, type InputHTMLAttributes, type Ref } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  nhan: string
  loi?: string
  ref?: Ref<HTMLInputElement>
}

/** Ô nhập có nhãn và thông báo lỗi – dùng trực tiếp với register() của React Hook Form. */
export function Input({ nhan, loi, className = '', ref, ...props }: Props) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {nhan}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={loi ? true : undefined}
        aria-describedby={loi ? `${id}-loi` : undefined}
        className={`block w-full rounded-lg border bg-white px-3 py-2.5 text-sm shadow-xs outline-none transition focus:ring-2 ${
          loi
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 focus:border-brand-500 focus:ring-brand-200'
        }`}
        {...props}
      />
      {loi && (
        <p id={`${id}-loi`} className="mt-1 text-sm text-red-600">
          {loi}
        </p>
      )}
    </div>
  )
}
