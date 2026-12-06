export function Spinner({ className = 'size-6' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center text-brand-600" role="status">
      <Spinner className="size-10" />
      <span className="sr-only">Đang tải…</span>
    </div>
  )
}
