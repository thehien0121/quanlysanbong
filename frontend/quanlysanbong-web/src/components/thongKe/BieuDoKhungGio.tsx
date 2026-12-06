import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { ThongKeKhungGio } from '@/types/thongKe'
import { KhungBieuDo } from './KhungBieuDo'
import { MAU } from './hangSo'

export function BieuDoKhungGio({ du, dangTai }: { du?: ThongKeKhungGio[]; dangTai: boolean }) {
  const co = du?.some((x) => x.soLuotDat > 0) ?? false
  // Tô đậm 3 khung đông nhất (chỉ khi có lượt đặt)
  const top3 = new Set(
    [...(du ?? [])]
      .filter((x) => x.soLuotDat > 0)
      .sort((a, b) => b.soLuotDat - a.soLuotDat)
      .slice(0, 3)
      .map((x) => x.khungGioId),
  )
  return (
    <KhungBieuDo tieuDe="Khung giờ đông khách" moTa="3 khung đông nhất được tô đậm" dangTai={dangTai} rong={!co}>
      <div className="h-64" role="img" aria-label="Biểu đồ cột số lượt đặt theo khung giờ">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={du} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={MAU.luoi} vertical={false} />
            <XAxis
              dataKey="gioBatDau"
              tick={{ fill: MAU.chu, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-35}
              textAnchor="end"
              height={44}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: MAU.chu, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip
              formatter={(v) => [`${v} lượt`, 'Số lượt đặt']}
              labelFormatter={(v, p) =>
                `Khung ${v}–${(p?.[0]?.payload as ThongKeKhungGio | undefined)?.gioKetThuc ?? ''}`
              }
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
            />
            <Bar dataKey="soLuotDat" radius={[4, 4, 0, 0]}>
              {du?.map((k) => (
                <Cell key={k.khungGioId} fill={top3.has(k.khungGioId) ? '#15803d' : MAU.nhat} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </KhungBieuDo>
  )
}
