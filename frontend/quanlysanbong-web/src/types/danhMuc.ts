export interface LoaiSan {
  id: number
  tenLoai: string
  soNguoiMoiDoi: number
  moTa: string | null
}

export interface LoaiSanQuanLy extends LoaiSan {
  soSan: number
}

export interface LoaiSanRequest {
  tenLoai: string
  soNguoiMoiDoi: number
  moTa?: string
}

export interface KhungGio {
  id: number
  gioBatDau: string
  gioKetThuc: string
}

export interface KhungGioQuanLy extends KhungGio {
  kichHoat: boolean
  soDon: number
  soDonSapToi: number
}

export interface KhungGioRequest {
  gioBatDau: string
  kichHoat: boolean
}
