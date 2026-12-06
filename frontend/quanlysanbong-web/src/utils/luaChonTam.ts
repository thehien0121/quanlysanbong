import type { OChon } from '@/types/lichSan'

const KHOA = 'dat-san-tam'

interface LuaChonTam {
  ngay: string
  o: OChon[]
}

/** Lưu lựa chọn khi khách chưa đăng nhập bấm "Tiếp tục", để khôi phục sau khi đăng nhập. */
export function luuLuaChonTam(ngay: string, o: OChon[]) {
  sessionStorage.setItem(KHOA, JSON.stringify({ ngay, o } satisfies LuaChonTam))
}

export function docLuaChonTam(ngay: string): OChon[] {
  try {
    const d = JSON.parse(sessionStorage.getItem(KHOA) ?? 'null') as LuaChonTam | null
    return d && d.ngay === ngay && Array.isArray(d.o) ? d.o : []
  } catch {
    return []
  }
}

export function xoaLuaChonTam() {
  sessionStorage.removeItem(KHOA)
}
