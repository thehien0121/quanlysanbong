export const MAU = {
  chinh: '#16a34a',
  nhat: '#86efac',
  luoi: '#e2e8f0',
  chu: '#475569',
}

export const tienRutGon = (v: number) =>
  v >= 1_000_000
    ? `${(v / 1_000_000).toFixed(1).replace('.', ',').replace(',0', '')}tr`
    : v >= 1000
      ? `${Math.round(v / 1000)}k`
      : String(v)
