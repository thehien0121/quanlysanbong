import { useEffect, useState } from 'react'

/** Trả về giá trị sau khi người dùng ngừng thay đổi trong `doTreMs` mili giây. */
export function useDebounce<T>(giaTri: T, doTreMs = 400): T {
  const [giaTriTre, setGiaTriTre] = useState(giaTri)
  useEffect(() => {
    const t = setTimeout(() => setGiaTriTre(giaTri), doTreMs)
    return () => clearTimeout(t)
  }, [giaTri, doTreMs])
  return giaTriTre
}
