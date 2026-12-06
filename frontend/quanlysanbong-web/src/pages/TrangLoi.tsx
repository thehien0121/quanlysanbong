import { Link } from 'react-router'

function TrangLoi({ ma, tieuDe, moTa }: { ma: string; tieuDe: string; moTa: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="text-5xl font-bold text-brand-600">{ma}</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">{tieuDe}</h1>
      <p className="mt-2 text-slate-500">{moTa}</p>
      <Link
        to="/"
        className="mt-8 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Về trang chủ
      </Link>
    </div>
  )
}

export function KhongCoQuyen() {
  return <TrangLoi ma="403" tieuDe="Không có quyền truy cập" moTa="Tài khoản của bạn không được phép xem trang này." />
}

export function KhongTimThay() {
  return <TrangLoi ma="404" tieuDe="Không tìm thấy trang" moTa="Đường dẫn không tồn tại hoặc đã bị thay đổi." />
}
