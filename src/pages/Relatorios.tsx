import { Users, Building2, UserCheck, UserMinus, FileText, FileX } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell } from 'recharts'

const metrics = [
  {
    title: 'Total Colaboradores',
    value: '156',
    desc: 'Registros no sistema',
    icon: Users,
    color: '#ea5543',
  },
  {
    title: 'Total Setores',
    value: '12',
    desc: 'Departamentos ativos',
    icon: Building2,
    color: '#ee725f',
  },
  {
    title: 'Colab. Ativos',
    value: '142',
    desc: 'Atualmente trabalhando',
    icon: UserCheck,
    color: '#ea5543',
  },
  {
    title: 'Colab. Inativos',
    value: '14',
    desc: 'Desligados ou afastados',
    icon: UserMinus,
    color: '#f9c3ad',
  },
  {
    title: 'Contratos Vigentes',
    value: '142',
    desc: 'Vínculos ativos',
    icon: FileText,
    color: '#ea5543',
  },
  {
    title: 'Contratos Vencidos',
    value: '5',
    desc: 'Vínculos encerrados',
    icon: FileX,
    color: '#f9c3ad',
  },
]

const barData = [
  { setor: 'Tecnologia', count: 45 },
  { setor: 'Operações', count: 38 },
  { setor: 'Vendas', count: 35 },
  { setor: 'Marketing', count: 18 },
  { setor: 'Financeiro', count: 12 },
  { setor: 'RH', count: 8 },
]

const pieData = [
  { name: 'Ativos', value: 142, color: '#ea5543' },
  { name: 'Inativos', value: 14, color: '#f9c3ad' },
]

export default function Relatorios() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Dashboard RH</h2>
        <p className="text-muted-foreground">
          Visão geral e indicadores estratégicos da organização.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {metrics.map((m, i) => (
          <Card
            key={i}
            className="hover:shadow-md transition-shadow border-l-4"
            style={{ borderLeftColor: m.color }}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between space-x-2">
                <h3
                  className="text-sm font-medium text-muted-foreground line-clamp-1"
                  title={m.title}
                >
                  {m.title}
                </h3>
                <div className="p-2 rounded-md bg-muted/50">
                  <m.icon className="h-4 w-4" style={{ color: m.color }} />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-3xl font-bold">{m.value}</div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{m.desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Colaboradores por Setor</CardTitle>
            <CardDescription>Distribuição da força de trabalho por área.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end">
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
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#ea5543' : '#ee725f'} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Status dos Colaboradores</CardTitle>
            <CardDescription>Proporção atual entre perfis ativos e inativos.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center min-h-[300px]">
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
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
