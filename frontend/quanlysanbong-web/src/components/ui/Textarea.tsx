import { useId, type Ref, type TextareaHTMLAttributes } from 'react'
import { lopO } from './lopO'

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  nhan: string
  loi?: string
  /** Độ dài hiện tại – truyền vào để hiện bộ đếm ký tự khi có maxLength */
  doDai?: number
  ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({ nhan, loi, doDai, className = '', ref, rows = 3, ...props }: Props) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {nhan}
        {props.required && <span className="text-red-600"> *</span>}
      </label>
      <textarea
        id={id}
        ref={ref}
        rows={rows}
        aria-invalid={loi ? true : undefined}
        aria-describedby={loi ? `${id}-loi` : undefined}
        className={`${lopO(!!loi)} resize-y`}
        {...props}
      />
      <div className="mt-1 flex justify-between gap-2">
        {loi ? (
          <p id={`${id}-loi`} role="alert" className="text-sm text-red-700">
            {loi}
          </p>
        ) : (
          <span />
        )}
        {props.maxLength && doDai !== undefined && (
          <span className="text-xs text-slate-500">
            {doDai}/{props.maxLength}
          </span>
        )}
      </div>
    </div>
  )
}
