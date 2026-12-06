import { useQuery } from '@tanstack/react-query'
import { xacThucApi } from '@/api/xacThucApi'
import { Spinner } from '@/components/ui/Spinner'
import { ThongBao } from '@/components/ui/ThongBao'
import { layThongBaoLoi } from '@/utils/loi'

// Bảng điều khiển tạm cho GĐ 3: gọi API có bảo vệ JWT để kiểm chứng xác thực end-to-end
export function BangDieuKhien() {
  const { data, isPending, error } = useQuery({
    queryKey: ['tai-khoan', 'toi'],
    queryFn: xacThucApi.layThongTinCuaToi,
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Bảng điều khiển</h1>

      {isPending && <Spinner className="size-6 text-brand-600" />}
      {error && <ThongBao loai="loi">{layThongBaoLoi(error)}</ThongBao>}
      {data && (
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-lg font-semibold">Xin chào, {data.hoTen}!</p>
          <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
            <dt className="text-slate-500">Email</dt>
            <dd>{data.email}</dd>
            <dt className="text-slate-500">Số điện thoại</dt>
            <dd>{data.soDienThoai ?? '—'}</dd>
            <dt className="text-slate-500">Vai trò</dt>
            <dd>{data.vaiTro.join(', ')}</dd>
          </dl>
          <p className="mt-4 text-sm text-slate-500">
            Dữ liệu trên lấy từ <code className="rounded bg-slate-100 px-1">GET /api/tai-khoan/toi</code> (yêu cầu JWT).
            Các chức năng quản lý sẽ được bổ sung ở giai đoạn 4.
          </p>
        </div>
      )}
    </div>
  )
}
