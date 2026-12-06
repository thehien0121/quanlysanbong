import { useId, useState } from 'react'
import { Input } from '@/components/ui/Input'
import { useDebounce } from '@/hooks/useDebounce'
import { useGoiYKhach } from '@/hooks/useKhachHang'
import type { KhachGoiY } from '@/types/khachHang'

interface Props {
  value: string
  onChange: (sdt: string) => void
  onChon: (khach: KhachGoiY) => void
  loi?: string
}

/** Ô số điện thoại có gợi ý khách (debounce 300 ms, ≥ 3 chữ số). */
export function OGoiYKhach({ value, onChange, onChon, loi }: Props) {
  const idDs = useId()
  const [mo, setMo] = useState(false)
  const sdt = useDebounce(value.trim(), 300)
  const { data } = useGoiYKhach(sdt)
  const hienThi = mo && sdt.length >= 3 && sdt === value.trim() && (data?.length ?? 0) > 0

  return (
    <div className="relative">
      <Input
        nhan="Số điện thoại"
        required
        inputMode="tel"
        autoComplete="off"
        maxLength={10}
        value={value}
        loi={loi}
        goiY="Nhập từ 3 số để tìm khách đã có"
        aria-controls={hienThi ? idDs : undefined}
        aria-expanded={hienThi}
        onChange={(e) => {
          onChange(e.target.value.replace(/\D/g, ''))
          setMo(true)
        }}
        onFocus={() => setMo(true)}
        onBlur={() => setTimeout(() => setMo(false), 150)}
      />
      {hienThi && (
        <ul
          id={idDs}
          className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-lg bg-white shadow-lg ring-1 ring-slate-200"
        >
          {data?.map((k) => (
            <li key={k.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChon(k)
                  setMo(false)
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-brand-50 max-sm:min-h-11"
              >
                <span className="font-medium text-slate-900">{k.hoTen}</span>
                <span className="tabular-nums text-slate-600">{k.soDienThoai}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
