import type { ReactNode } from 'react'

type Loai = 'loi' | 'thanhCong' | 'thongTin'

const lop: Record<Loai, string> = {
  loi: 'bg-red-50 text-red-700 ring-red-200',
  thanhCong: 'bg-brand-50 text-brand-800 ring-brand-200',
  thongTin: 'bg-sky-50 text-sky-800 ring-sky-200',
}

export function ThongBao({ loai = 'thongTin', children }: { loai?: Loai; children: ReactNode }) {
  return (
    <div role={loai === 'loi' ? 'alert' : 'status'} className={`rounded-lg px-4 py-3 text-sm ring-1 ${lop[loai]}`}>
      {children}
    </div>
  )
}
