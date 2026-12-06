import { format, parseISO } from 'date-fns'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { DoanhThuNgay } from '@/types/thongKe'
import { dinhDangTien } from '@/utils/dinhDang'
import { KhungBieuDo } from './KhungBieuDo'
import { MAU, tienRutGon } from './hangSo'

export function BieuDoDoanhThu({ du, dangTai }: { du?: DoanhThuNgay[]; dangTai: boolean }) {
  const coDoanhThu = du?.some((x) => x.doanhThu > 0) ?? false
  return (
    <KhungBieuDo tieuDe="Doanh thu theo ngày" dangTai={dangTai} rong={!coDoanhThu}>
      <div className="h-64" role="img" aria-label="Biểu đồ vùng doanh thu theo ngày">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={du} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="vung" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={MAU.chinh} stopOpacity={0.25} />
                <stop offset="100%" stopColor={MAU.chinh} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={MAU.luoi} vertical={false} />
            <XAxis
              dataKey="ngay"
              tickFormatter={(v: string) => format(parseISO(v), 'dd/MM')}
              tick={{ fill: MAU.chu, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              tickFormatter={tienRutGon}
              tick={{ fill: MAU.chu, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <Tooltip
              formatter={(v) => [dinhDangTien(Number(v)), 'Doanh thu']}
              labelFormatter={(v) => format(parseISO(String(v)), 'dd/MM/yyyy')}
              contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
            />
            <Area
              type="monotone"
              dataKey="doanhThu"
              stroke={MAU.chinh}
              strokeWidth={2}
              fill="url(#vung)"
              activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </KhungBieuDo>
  )
}
