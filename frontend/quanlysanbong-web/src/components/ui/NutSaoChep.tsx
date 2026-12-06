import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

export function NutSaoChep({ giaTri, nhan = 'Sao chép' }: { giaTri: string; nhan?: string }) {
  const [daChep, setDaChep] = useState(false)
  const chep = async () => {
    try {
      await navigator.clipboard.writeText(giaTri)
      setDaChep(true)
      toast.success('Đã sao chép')
      setTimeout(() => setDaChep(false), 1500)
    } catch {
      toast.error('Không sao chép được, vui lòng chép thủ công')
    }
  }
  return (
    <button
      type="button"
      onClick={chep}
      aria-label={`${nhan}: ${giaTri}`}
      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 max-sm:size-11"
    >
      {daChep ? <Check className="size-4 text-brand-700" aria-hidden /> : <Copy className="size-4" aria-hidden />}
    </button>
  )
}
