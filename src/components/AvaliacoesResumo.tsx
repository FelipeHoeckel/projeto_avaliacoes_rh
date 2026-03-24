import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'

interface ResumoProps {
  scoresData: any[]
  historicalData: any[]
  onGeneratePDI: () => void
  showPDIButton: boolean
}

export function AvaliacoesResumo({
  scoresData,
  historicalData,
  onGeneratePDI,
  showPDIButton,
}: ResumoProps) {
  return (
    <div className="space-y-6 pb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Pontuação por Dimensão</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ score: { label: 'Nota', color: '#ea5543' } }}
              className="h-[250px] w-full"
            >
              <BarChart data={scoresData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 10]}
                  tick={{ fill: '#64748b' }}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="score" fill="var(--color-score)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Comparativo Histórico</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ pontuacao: { label: 'Média', color: '#ee725f' } }}
              className="h-[250px] w-full"
            >
              <LineChart
                data={historicalData}
                margin={{ top: 20, right: 20, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="ciclo"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 10]}
                  tick={{ fill: '#64748b' }}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="pontuacao"
                  stroke="var(--color-pontuacao)"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#ee725f' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Histórico de Avaliações</CardTitle>
          {showPDIButton && (
            <Button
              onClick={onGeneratePDI}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white shadow-sm"
            >
              Gerar PDI Automático
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead>Data Limite</TableHead>
                <TableHead>Ciclo</TableHead>
                <TableHead>Pontuação Final</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {historicalData.map((h, i) => (
                <TableRow key={i} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell>{h.data}</TableCell>
                  <TableCell>{h.ciclo}</TableCell>
                  <TableCell className="font-bold text-slate-700">{h.pontuacao}</TableCell>
                </TableRow>
              ))}
              {historicalData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-6 text-muted-foreground">
                    Nenhum histórico encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
