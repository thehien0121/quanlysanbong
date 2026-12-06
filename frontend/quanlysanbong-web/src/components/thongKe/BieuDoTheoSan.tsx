import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { ThongKeSan } from '@/types/thongKe'
import { dinhDangTien } from '@/utils/dinhDang'
import { KhungBieuDo } from './KhungBieuDo'
import { MAU, tienRutGon } from './hangSo'

export function BieuDoTheoSan({ du, dangTai }: { du?: ThongKeSan[]; dangTai: boolean }) {
  const co = du?.some((x) => x.doanhThu > 0 || x.soKhungDaDat > 0) ?? false
  return (
    <KhungBieuDo tieuDe="Doanh thu theo sân" dangTai={dangTai} rong={!co}>
      <div
        style={{ height: Math.max(180, (du?.length ?? 0) * 44) }}
        role="img"
        aria-label="Biểu đồ cột ngang doanh thu theo sân"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={du} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={MAU.luoi} horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={tienRutGon}
              tick={{ fill: MAU.chu, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="tenSan"
              width={64}
              tick={{ fill: MAU.chu, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(v) => [dinhDangTien(Number(v)), 'Doanh thu']}
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
            />
            <Bar dataKey="doanhThu" fill={MAU.chinh} radius={[0, 4, 4, 0]} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="mt-3 w-full text-sm tabular-nums">
        <caption className="sr-only">Số khung đã đặt và tỷ lệ lấp đầy theo sân</caption>
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-600">
            <th scope="col" className="py-1.5 font-medium">
              Sân
            </th>
            <th scope="col" className="py-1.5 text-right font-medium">
              Khung đã đặt
            </th>
            <th scope="col" className="py-1.5 text-right font-medium">
              Lấp đầy
            </th>
          </tr>
        </thead>
        <tbody>
          {du?.map((s) => (
            <tr key={s.sanId} className="border-b border-slate-100">
              <th scope="row" className="py-1.5 text-left font-normal">
                {s.tenSan}
              </th>
              <td className="py-1.5 text-right">{s.soKhungDaDat}</td>
              <td className="py-1.5 text-right">{(s.tyLeLapDay * 100).toFixed(1).replace('.', ',')}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </KhungBieuDo>
  )
}
