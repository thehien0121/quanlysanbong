const boDinhDangTien = new Intl.NumberFormat('vi-VN')

/** 300000 → "300.000 đ" */
export function dinhDangTien(soTien: number): string {
  return `${boDinhDangTien.format(soTien)} đ`
}

/** "2026-12-10" hoặc ISO datetime → "10/12/2026" */
export function dinhDangNgay(giaTri: string): string {
  const [nam, thang, ngay] = giaTri.slice(0, 10).split('-')
  return `${ngay}/${thang}/${nam}`
}

/** ISO datetime → "10/12/2026 17:30" */
export function dinhDangNgayGio(giaTri: string): string {
  return `${dinhDangNgay(giaTri)} ${giaTri.slice(11, 16)}`
}
