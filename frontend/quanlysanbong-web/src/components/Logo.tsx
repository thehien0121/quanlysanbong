import { Link } from 'react-router'

export function Logo({ den = '/', ten = 'Sân bóng TH' }: { den?: string; ten?: string }) {
  return (
    <Link to={den} className="flex items-center gap-2 font-bold text-brand-900">
      <img src="/favicon.svg" alt="" className="size-8" />
      <span className="text-lg">{ten}</span>
    </Link>
  )
}
