import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell } from 'recharts'

interface DashboardChartsProps {
  barData: any[]
  pieData: any[]
  totalAtivos: number
  totalInativos: number
}

export default function DashboardCharts({
  barData,
  pieData,
  totalAtivos,
  totalInativos,
}: DashboardChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Colaboradores por Setor</CardTitle>
          <CardDescription>Distribuição da força de trabalho por área.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-end">
          {barData.length > 0 ? (
            <ChartContainer
              config={{ count: { label: 'Colaboradores', color: '#ea5543' } }}
              className="h-[300px] w-full"
            >
              <BarChart data={barData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="setor" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="count"
                  fill="var(--color-count)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={60}
                >
                  {barData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#ea5543' : '#ee725f'} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          ) : (
            <div className="h-[300px] w-full flex items-center justify-center text-muted-foreground text-sm">
              Nenhum dado encontrado para os filtros atuais.
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Status dos Colaboradores</CardTitle>
          <CardDescription>Proporção atual entre perfis ativos e inativos.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center min-h-[300px]">
          {totalAtivos > 0 || totalInativos > 0 ? (
            <ChartContainer
              config={{
                ativos: { label: 'Ativos', color: '#ea5543' },
                inativos: { label: 'Inativos', color: '#f9c3ad' },
              }}
              className="h-[250px] w-full"
            >
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} className="mt-4" />
              </PieChart>
            </ChartContainer>
          ) : (
            <div className="h-[250px] w-full flex items-center justify-center text-muted-foreground text-sm">
              Nenhum dado encontrado para os filtros atuais.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
