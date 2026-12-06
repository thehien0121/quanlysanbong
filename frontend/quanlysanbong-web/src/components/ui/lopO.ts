/** Kiểu dùng chung cho Input / Select / Textarea (vùng chạm ≥ 44px trên điện thoại). */
export const lopO = (coLoi: boolean) =>
  `block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:bg-slate-100 disabled:text-slate-500 max-sm:min-h-11 ${
    coLoi
      ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
      : 'border-slate-300 focus:border-brand-600 focus:ring-brand-200'
  }`
