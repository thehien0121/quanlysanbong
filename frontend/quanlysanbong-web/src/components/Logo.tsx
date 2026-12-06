import { Link } from 'react-router'

export function Logo({ den = '/' }: { den?: string }) {
  return (
    <Link to={den} className="flex items-center gap-2 font-bold text-brand-800">
      <img src="/favicon.svg" alt="" className="size-8" />
      <span className="text-lg">Sân bóng TH</span>
    </Link>
  )
}
