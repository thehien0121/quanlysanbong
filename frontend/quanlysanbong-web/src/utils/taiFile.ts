import type { AxiosResponse } from 'axios'

/** Tải file từ response blob (cần header Authorization nên không dùng <a href> trực tiếp). */
export function taiFileTuResponse(res: AxiosResponse<Blob>, tenMacDinh: string) {
  const cd = res.headers['content-disposition'] as string | undefined
  const ten =
    /filename\*=UTF-8''([^;]+)/i.exec(cd ?? '')?.[1] ?? /filename="?([^";]+)"?/i.exec(cd ?? '')?.[1] ?? tenMacDinh
  const url = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = url
  a.download = decodeURIComponent(ten)
  document.body.append(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
