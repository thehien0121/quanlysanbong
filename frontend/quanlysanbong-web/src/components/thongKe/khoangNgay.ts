import { format, startOfMonth } from 'date-fns'
import type { KhoangNgay } from '@/types/thongKe'

const d = (x: Date) => format(x, 'yyyy-MM-dd')

export function khoangMacDinh(homNay: Date): KhoangNgay {
  return { tuNgay: d(startOfMonth(homNay)), denNgay: d(homNay) }
}
