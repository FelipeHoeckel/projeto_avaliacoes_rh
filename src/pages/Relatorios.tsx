import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
} from 'recharts'

const performanceData = [
  { dept: 'Tech', score: 8.5 },
  { dept: 'Vendas', score: 7.2 },
  { dept: 'Mkt', score: 8.0 },
  { dept: 'RH', score: 9.1 },
  { dept: 'Finan', score: 7.8 },
]

const statusData = [
  { name: 'Concluídas', value: 400, color: 'hsl(var(--primary))' },
  { name: 'Em andamento', value: 300, color: 'hsl(var(--secondary))' },
  { name: 'Atrasadas', value: 100, color: 'hsl(var(--destructive))' },
]

const growthData = [
  { month: 'Jan', value: 65 },
  { month: 'Fev', value: 68 },
  { month: 'Mar', value: 74 },
  { month: 'Abr', value: 72 },
  { month: 'Mai', value: 85 },
  { month: 'Jun', value: 88 },
]

export default function Relatorios() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Relatórios Analíticos</h2>
        <p className="text-muted-foreground">
          Métricas e insights sobre a performance organizacional.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance por Departamento</CardTitle>
            <CardDescription>Média de notas na última avaliação (escala 0-10).</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ score: { label: 'Nota Média', color: 'hsl(var(--primary))' } }}
              className="h-[300px] w-full"
            >
              <BarChart data={performanceData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="dept" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} domain={[0, 10]} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="score"
                  fill="var(--color-score)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={50}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status das Avaliações</CardTitle>
            <CardDescription>Distribuição do ciclo atual.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center items-center h-[300px]">
            <ChartContainer
              config={{
                concluidas: { label: 'Concluídas', color: 'hsl(var(--primary))' },
                andamento: { label: 'Em andamento', color: 'hsl(var(--secondary))' },
                atrasadas: { label: 'Atrasadas', color: 'hsl(var(--destructive))' },
              }}
              className="h-full w-full"
            >
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Índice de Crescimento Pessoal</CardTitle>
            <CardDescription>Evolução geral das metas de PDI nos últimos 6 meses.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ value: { label: 'Índice Geral', color: 'hsl(var(--primary))' } }}
              className="h-[300px] w-full"
            >
              <LineChart data={growthData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="var(--color-value)"
                  strokeWidth={3}
                  dot={{ r: 4, fill: 'var(--color-value)' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
