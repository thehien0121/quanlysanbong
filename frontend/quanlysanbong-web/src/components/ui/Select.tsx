import { useId, type Ref, type SelectHTMLAttributes } from 'react'
import { lopO } from './lopO'

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  nhan: string
  loi?: string
  ref?: Ref<HTMLSelectElement>
}

export function Select({ nhan, loi, className = '', ref, children, ...props }: Props) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {nhan}
      </label>
      <select
        id={id}
        ref={ref}
        aria-invalid={loi ? true : undefined}
        aria-describedby={loi ? `${id}-loi` : undefined}
        className={`${lopO(!!loi)} cursor-pointer`}
        {...props}
      >
        {children}
      </select>
      {loi && (
        <p id={`${id}-loi`} role="alert" className="mt-1 text-sm text-red-700">
          {loi}
        </p>
      )}
    </div>
  )
}
