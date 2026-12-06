import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import type { DangNhapResponse } from '@/types/api'

const URL_LAM_MOI = '/xac-thuc/lam-moi-token'

/** Client gọi API: tự gắn access token và tự làm mới token khi gặp 401. */
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // gửi kèm cookie refreshToken
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Các request cùng gặp 401 sẽ chờ chung MỘT lần gọi làm mới token
let dangLamMoi: Promise<string | null> | null = null

/** Gọi API làm mới token (axios thuần, không qua interceptor). Trả về access token mới hoặc null. */
export function lamMoiToken(): Promise<string | null> {
  dangLamMoi ??= axios
    .post<DangNhapResponse>(`/api${URL_LAM_MOI}`, null, { withCredentials: true })
    .then((res) => {
      useAuthStore.getState().datPhien(res.data)
      return res.data.accessToken
    })
    .catch(() => {
      useAuthStore.getState().xoaPhien()
      return null
    })
    .finally(() => {
      dangLamMoi = null
    })
  return dangLamMoi
}

type CauHinhCoThuLai = InternalAxiosRequestConfig & { _daThuLai?: boolean }

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const config = error.config as CauHinhCoThuLai | undefined
    const laApiXacThuc = config?.url?.startsWith('/xac-thuc/')

    if (error.response?.status === 401 && config && !config._daThuLai && !laApiXacThuc) {
      config._daThuLai = true
      const tokenMoi = await lamMoiToken()
      if (tokenMoi) {
        config.headers.Authorization = `Bearer ${tokenMoi}`
        return api(config)
      }
    }
    return Promise.reject(error)
  },
)
