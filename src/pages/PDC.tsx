import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  ZAxis,
  ReferenceLine,
} from 'recharts'
import { TrendingUp, Activity, Crosshair, Target, BrainCircuit } from 'lucide-react'

// Mock Data para apresentação visual end-to-end do dashboard da equipe
const MOCK_TEAM_MEMBERS = [
  { id: '1', nome: 'Ana Silva', performance: 8.5, potencial: 9.0 },
  { id: '2', nome: 'Carlos Souza', performance: 6.5, potencial: 7.0 },
  { id: '3', nome: 'Bruno Costa', performance: 4.5, potencial: 5.0 },
  { id: '4', nome: 'Mariana Lima', performance: 9.5, potencial: 8.0 },
  { id: '5', nome: 'João Pedro', performance: 7.0, potencial: 6.5 },
  { id: '6', nome: 'Lucas Almeida', performance: 8.0, potencial: 7.5 },
  { id: '7', nome: 'Fernanda Rocha', performance: 5.5, potencial: 6.0 },
]

const MOCK_DIMENSOES = [
  { nome: 'Técnicas', media: 7.8 },
  { nome: 'Comportamental', media: 8.2 },
  { nome: 'Liderança', media: 6.5 },
  { nome: 'Foco Resultados', media: 8.5 },
]

const MOCK_EVOLUTION = [
  { ciclo: 'Q1 2025', media: 6.8, perf: 6.5, pot: 7.0, tec: 7.0, comp: 6.5, lid: 6.0, foc: 7.5 },
  { ciclo: 'Q2 2025', media: 7.2, perf: 7.0, pot: 7.4, tec: 7.3, comp: 7.0, lid: 6.3, foc: 8.0 },
  { ciclo: 'Q3 2025', media: 7.5, perf: 7.6, pot: 7.5, tec: 7.5, comp: 7.8, lid: 6.4, foc: 8.2 },
  { ciclo: 'Q4 2025', media: 7.8, perf: 8.0, pot: 8.0, tec: 7.8, comp: 8.2, lid: 6.5, foc: 8.5 },
]

const chartConfigMedia = { media: { label: 'Média Geral', color: 'hsl(var(--primary))' } }
const chartConfigPerf = { perf: { label: 'Performance', color: '#3b82f6' } }
const chartConfigPot = { pot: { label: 'Potencial', color: '#8b5cf6' } }
const chartConfigDimensoes = {
  tec: { label: 'Técnicas', color: '#3b82f6' },
  comp: { label: 'Comportamental', color: '#8b5cf6' },
  lid: { label: 'Liderança', color: '#ec4899' },
  foc: { label: 'Foco Resultados', color: '#f59e0b' },
}
const chartConfigNineBox = {
  performance: { label: 'Performance', color: 'hsl(var(--primary))' },
  potencial: { label: 'Potencial', color: 'hsl(var(--primary))' },
}
const chartConfigMapeamento = {
  media: { label: 'Média', color: 'hsl(var(--primary))' },
}

export default function PDC() {
  const [gestores, setGestores] = useState<any[]>([])
  const [selectedGestor, setSelectedGestor] = useState<string>('')

  const [teamData, setTeamData] = useState({
    members: MOCK_TEAM_MEMBERS,
    dimensoes: MOCK_DIMENSOES,
    evolution: MOCK_EVOLUTION,
    configDimensoes: chartConfigDimensoes,
  })

  useEffect(() => {
    async function loadGestores() {
      try {
        const { data } = await supabase
          .from('colaboradores')
          .select('id, nome')
          .eq('eh_gestor', true)
          .eq('status', 'Ativo')
          .order('nome')

        if (data && data.length > 0) {
          setGestores(data)
          setSelectedGestor(data[0].id)
        } else {
          setGestores([{ id: 'mock', nome: 'Gestor Principal' }])
          setSelectedGestor('mock')
        }
      } catch (error) {
        console.error(error)
      }
    }
    loadGestores()
  }, [])

  useEffect(() => {
    if (!selectedGestor) return

    async function fetchTeamData() {
      try {
        const { data: avData } = await supabase
          .from('avaliacoes')
          .select(`
            id, ciclo, data_vencimento,
            colaborador:colaboradores!avaliacoes_colaborador_id_fkey(id, nome),
            respostas:respostas_avaliacao(
              nota,
              criterio:criterios_avaliacao(
                dimensao:dimensoes_avaliacao(nome, tipo_dimensao)
              )
            )
          `)
          .eq('gestor_id', selectedGestor)

        if (!avData || avData.length === 0) {
          const salt = selectedGestor.charCodeAt(0) || 0
          const vary = (val: number) =>
            Number(Math.min(10, Math.max(0, val + (salt % 4) - 1.5)).toFixed(1))

          setTeamData({
            members: MOCK_TEAM_MEMBERS.map((m) => ({
              ...m,
              performance: vary(m.performance),
              potencial: vary(m.potencial),
            })),
            dimensoes: MOCK_DIMENSOES.map((d) => ({ ...d, media: vary(d.media) })),
            evolution: MOCK_EVOLUTION.map((e) => ({
              ...e,
              media: vary(e.media),
              perf: vary(e.perf),
              pot: vary(e.pot),
              tec: vary(e.tec),
              comp: vary(e.comp),
              lid: vary(e.lid),
              foc: vary(e.foc),
            })),
            configDimensoes: chartConfigDimensoes,
          })
          return
        }

        const membersMap = new Map()
        const dimensoesMap = new Map()
        const evolutionMap = new Map()

        avData.forEach((av: any) => {
          const colab = Array.isArray(av.colaborador) ? av.colaborador[0] : av.colaborador
          if (!colab) return

          if (!membersMap.has(colab.id)) {
            membersMap.set(colab.id, {
              id: colab.id,
              nome: colab.nome,
              performance: 0,
              potencial: 0,
              evalCount: 0,
            })
          }
          const member = membersMap.get(colab.id)!
          let perfSum = 0,
            perfCount = 0,
            potSum = 0,
            potCount = 0

          const cicloName = av.ciclo || 'Atual'
          if (!evolutionMap.has(cicloName)) {
            evolutionMap.set(cicloName, {
              ciclo: cicloName,
              sum: 0,
              count: 0,
              perfSum: 0,
              perfCount: 0,
              potSum: 0,
              potCount: 0,
              dims: {},
            })
          }
          const evo = evolutionMap.get(cicloName)!

          av.respostas?.forEach((resp: any) => {
            if (resp.nota == null) return
            const crit = Array.isArray(resp.criterio) ? resp.criterio[0] : resp.criterio
            const dim = crit
              ? Array.isArray(crit.dimensao)
                ? crit.dimensao[0]
                : crit.dimensao
              : null
            if (!dim) return

            const dimName = dim.nome || 'Outros'
            const tipo = dim.tipo_dimensao || 'Performance'

            if (!dimensoesMap.has(dimName))
              dimensoesMap.set(dimName, { nome: dimName, sum: 0, count: 0 })
            const d = dimensoesMap.get(dimName)!
            d.sum += resp.nota
            d.count += 1

            if (tipo === 'Performance') {
              perfSum += resp.nota
              perfCount++
              evo.perfSum += resp.nota
              evo.perfCount++
            } else if (tipo === 'Potencial') {
              potSum += resp.nota
              potCount++
              evo.potSum += resp.nota
              evo.potCount++
            }

            evo.sum += resp.nota
            evo.count++
            if (!evo.dims[dimName]) evo.dims[dimName] = { sum: 0, count: 0 }
            evo.dims[dimName].sum += resp.nota
            evo.dims[dimName].count++
          })

          if (perfCount > 0 || potCount > 0) {
            member.evalCount++
            if (perfCount > 0) member.performance += perfSum / perfCount
            if (potCount > 0) member.potencial += potSum / potCount
          }
        })

        const finalMembers = Array.from(membersMap.values())
          .filter((m) => m.evalCount > 0)
          .map((m) => ({
            ...m,
            performance: Number((m.performance / m.evalCount).toFixed(1)),
            potencial: Number((m.potencial / m.evalCount).toFixed(1)),
          }))

        if (finalMembers.length === 0) {
          const salt = selectedGestor.charCodeAt(0) || 0
          const vary = (val: number) =>
            Number(Math.min(10, Math.max(0, val + (salt % 4) - 1.5)).toFixed(1))
          setTeamData({
            members: MOCK_TEAM_MEMBERS.map((m) => ({
              ...m,
              performance: vary(m.performance),
              potencial: vary(m.potencial),
            })),
            dimensoes: MOCK_DIMENSOES.map((d) => ({ ...d, media: vary(d.media) })),
            evolution: MOCK_EVOLUTION.map((e) => ({
              ...e,
              media: vary(e.media),
              perf: vary(e.perf),
              pot: vary(e.pot),
              tec: vary(e.tec),
              comp: vary(e.comp),
              lid: vary(e.lid),
              foc: vary(e.foc),
            })),
            configDimensoes: chartConfigDimensoes,
          })
          return
        }

        const finalDimensoes = Array.from(dimensoesMap.values()).map((d) => ({
          nome: d.nome,
          media: Number((d.sum / d.count).toFixed(1)),
        }))

        const dynConfig: any = {}
        const finalEvolution = Array.from(evolutionMap.values()).map((e, i) => {
          const res: any = {
            ciclo: e.ciclo,
            media: Number((e.sum / e.count).toFixed(1)),
            perf: e.perfCount > 0 ? Number((e.perfSum / e.perfCount).toFixed(1)) : 0,
            pot: e.potCount > 0 ? Number((e.potSum / e.potCount).toFixed(1)) : 0,
          }
          Object.keys(e.dims).forEach((k, idx) => {
            const safeKey =
              k
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-zA-Z0-9]/g, '')
                .toLowerCase() || `dim${idx}`
            res[safeKey] = Number((e.dims[k].sum / e.dims[k].count).toFixed(1))
            if (!dynConfig[safeKey]) {
              dynConfig[safeKey] = { label: k, color: `hsl(${(idx * 50) % 360}, 70%, 50%)` }
            }
          })
          return res
        })

        setTeamData({
          members: finalMembers,
          dimensoes: finalDimensoes,
          evolution: finalEvolution,
          configDimensoes: dynConfig,
        })
      } catch (err) {
        console.error(err)
      }
    }

    fetchTeamData()
  }, [selectedGestor])

  const mediaPerf =
    teamData.members.length > 0
      ? teamData.members.reduce((acc, curr) => acc + curr.performance, 0) / teamData.members.length
      : 0
  const mediaPot =
    teamData.members.length > 0
      ? teamData.members.reduce((acc, curr) => acc + curr.potencial, 0) / teamData.members.length
      : 0

  return (
    <div className="space-y-10 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Plano de Desenvolvimento Coletivo
          </h2>
          <p className="text-muted-foreground">
            Acompanhamento de Performance, Potencial e Evolução da Equipe.
          </p>
        </div>
        <div className="w-full sm:w-72">
          <Select value={selectedGestor} onValueChange={setSelectedGestor}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Selecione um Avaliador" />
            </SelectTrigger>
            <SelectContent>
              {gestores.map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Nine Box Section */}
      <section className="space-y-6">
        <div className="flex flex-wrap justify-center gap-6">
          <Card className="min-w-[220px] text-center border-t-4 border-t-[#3b82f6] shadow-sm">
            <CardContent className="pt-6">
              <div className="flex justify-center mb-2">
                <Activity className="h-5 w-5 text-[#3b82f6]" />
              </div>
              <div className="text-sm font-medium text-muted-foreground mb-1">
                Performance Média da Equipe
              </div>
              <div className="text-3xl font-bold text-[#3b82f6]">{mediaPerf.toFixed(1)}</div>
            </CardContent>
          </Card>
          <Card className="min-w-[220px] text-center border-t-4 border-t-[#8b5cf6] shadow-sm">
            <CardContent className="pt-6">
              <div className="flex justify-center mb-2">
                <TrendingUp className="h-5 w-5 text-[#8b5cf6]" />
              </div>
              <div className="text-sm font-medium text-muted-foreground mb-1">
                Potencial Médio da Equipe
              </div>
              <div className="text-3xl font-bold text-[#8b5cf6]">{mediaPot.toFixed(1)}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crosshair className="h-5 w-5 text-primary" /> Nine-Box da Equipe
            </CardTitle>
            <CardDescription>
              Distribuição dos colaboradores ativos baseada em Performance e Potencial
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfigNineBox} className="h-[400px] w-full">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                <XAxis
                  type="number"
                  dataKey="performance"
                  name="Performance"
                  domain={[0, 10]}
                  ticks={[0, 3.33, 6.66, 10]}
                />
                <YAxis
                  type="number"
                  dataKey="potencial"
                  name="Potencial"
                  domain={[0, 10]}
                  ticks={[0, 3.33, 6.66, 10]}
                />
                <ZAxis type="category" dataKey="nome" name="Colaborador" />
                <ChartTooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={<ChartTooltipContent />}
                />
                <ReferenceLine
                  x={3.33}
                  stroke="hsl(var(--muted-foreground))"
                  strokeOpacity={0.5}
                  strokeDasharray="4 4"
                />
                <ReferenceLine
                  x={6.66}
                  stroke="hsl(var(--muted-foreground))"
                  strokeOpacity={0.5}
                  strokeDasharray="4 4"
                />
                <ReferenceLine
                  y={3.33}
                  stroke="hsl(var(--muted-foreground))"
                  strokeOpacity={0.5}
                  strokeDasharray="4 4"
                />
                <ReferenceLine
                  y={6.66}
                  stroke="hsl(var(--muted-foreground))"
                  strokeOpacity={0.5}
                  strokeDasharray="4 4"
                />
                <Scatter name="Colaboradores" data={teamData.members} fill="hsl(var(--primary))" />
              </ScatterChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </section>

      {/* Competências Section */}
      <section className="space-y-6">
        <div className="flex flex-wrap justify-center gap-4">
          {teamData.dimensoes.map((dim, i) => (
            <Card key={i} className="min-w-[180px] text-center shadow-sm">
              <CardContent className="pt-6 pb-6">
                <div className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                  {dim.nome}
                </div>
                <div className="text-2xl font-bold text-primary">{(dim.media || 0).toFixed(1)}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" /> Mapeamento de Competências
            </CardTitle>
            <CardDescription>Média geral da equipe por dimensão</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfigMapeamento} className="h-[300px]">
              <BarChart
                data={teamData.dimensoes}
                layout="vertical"
                margin={{ left: 40, right: 20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={true}
                  vertical={false}
                  opacity={0.5}
                />
                <XAxis type="number" domain={[0, 10]} />
                <YAxis
                  dataKey="nome"
                  type="category"
                  tickLine={false}
                  axisLine={false}
                  width={120}
                />
                <ChartTooltip cursor={{ fill: 'transparent' }} content={<ChartTooltipContent />} />
                <Bar dataKey="media" fill="var(--color-media)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </section>

      {/* Histórico Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <BrainCircuit className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-bold">Evolução Histórica da Equipe</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Evolução da Média Geral</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfigMedia} className="h-[250px]">
                <LineChart data={teamData.evolution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                  <XAxis dataKey="ciclo" />
                  <YAxis domain={[0, 10]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="media"
                    stroke="var(--color-media)"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Evolução das Dimensões</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={teamData.configDimensoes} className="h-[250px]">
                <LineChart data={teamData.evolution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                  <XAxis dataKey="ciclo" />
                  <YAxis domain={[0, 10]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  {Object.keys(teamData.configDimensoes).map((key) => (
                    <Line
                      key={key}
                      type="monotone"
                      dataKey={key}
                      stroke={`var(--color-${key})`}
                      strokeWidth={2}
                    />
                  ))}
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Evolução de Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfigPerf} className="h-[250px]">
                <LineChart data={teamData.evolution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                  <XAxis dataKey="ciclo" />
                  <YAxis domain={[0, 10]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="perf"
                    stroke="var(--color-perf)"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Evolução de Potencial</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfigPot} className="h-[250px]">
                <LineChart data={teamData.evolution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                  <XAxis dataKey="ciclo" />
                  <YAxis domain={[0, 10]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="pot"
                    stroke="var(--color-pot)"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
