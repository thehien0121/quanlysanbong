import { useEffect } from 'react'
import { RouterProvider } from 'react-router'
import { Toaster } from 'sonner'
import { xacThucApi } from '@/api/xacThucApi'
import { LoadingScreen } from '@/components/ui/Spinner'
import { router } from '@/routes/router'
import { useAuthStore } from '@/stores/authStore'

let daGoiKhoiPhuc = false

export default function App() {
  const daKhoiTao = useAuthStore((s) => s.daKhoiTao)

  useEffect(() => {
    // Gọi đúng 1 lần (StrictMode chạy effect 2 lần ở dev) – tránh dùng refresh token 2 lần
    if (daGoiKhoiPhuc) return
    daGoiKhoiPhuc = true
    void xacThucApi.khoiPhucPhien()
  }, [])

  if (!daKhoiTao) return <LoadingScreen />
  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors closeButton position="top-right" />
    </>
  )
}
