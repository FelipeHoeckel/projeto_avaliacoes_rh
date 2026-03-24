import { useEffect, useState, useMemo } from 'react'
import { Users, Building2, UserCheck, UserMinus, FileText, FileX, CalendarIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell } from 'recharts'
import { supabase } from '@/lib/supabase/client'
import { DateRange } from 'react-day-picker'
import { format } from 'date-fns'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

export default function Relatorios() {
  const [date, setDate] = useState<DateRange | undefined>()
  const [setor, setSetor] = useState<string>('todos')
  const [loading, setLoading] = useState(true)
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [setores, setSetores] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [colabRes, setorRes] = await Promise.all([
          supabase.from('colaboradores').select(`
            *,
            setor:setores!colaboradores_setor_id_fkey(id, nome),
            historico_contratos(id, data_contratacao, data_desligamento)
          `),
          supabase.from('setores').select('*').order('nome'),
        ])

        if (colabRes.data) setColaboradores(colabRes.data)
        if (setorRes.data) setSetores(setorRes.data)
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const {
    totalColaboradores,
    totalSetores,
    totalAtivos,
    totalInativos,
    contratosVigentes,
    contratosVencidos,
    barData,
    pieData,
  } = useMemo(() => {
    let filteredColabs = colaboradores

    if (setor !== 'todos') {
      filteredColabs = filteredColabs.filter((c) => c.setor_id === setor)
    }

    if (date?.from) {
      const fromDate = format(date.from, 'yyyy-MM-dd')
      const toDate = date.to ? format(date.to, 'yyyy-MM-dd') : fromDate

      filteredColabs = filteredColabs
        .map((c) => {
          const validContracts = (c.historico_contratos || []).filter(
            (hc: any) => hc.data_contratacao >= fromDate && hc.data_contratacao <= toDate,
          )
          return { ...c, _validContracts: validContracts }
        })
        .filter((c) => c._validContracts.length > 0)
    } else {
      filteredColabs = filteredColabs.map((c) => ({
        ...c,
        _validContracts: c.historico_contratos || [],
      }))
    }

    const today = format(new Date(), 'yyyy-MM-dd')

    let ativos = 0
    let inativos = 0
    let vigentes = 0
    let vencidos = 0

    const counts: Record<string, number> = {}

    filteredColabs.forEach((c) => {
      let hasActiveContract = false
      const contracts = c._validContracts || []

      if (contracts.length === 0) {
        inativos++
      } else {
        contracts.forEach((hc: any) => {
          const isVigente = !hc.data_desligamento || hc.data_desligamento >= today
          if (isVigente) {
            vigentes++
            hasActiveContract = true
          } else {
            vencidos++
          }
        })

        if (hasActiveContract) {
          ativos++
        } else {
          inativos++
        }
      }

      const sectorName = c.setor?.nome || 'Sem Setor'
      counts[sectorName] = (counts[sectorName] || 0) + 1
    })

    const bData = Object.entries(counts)
      .map(([setorName, count]) => ({
        setor: setorName,
        count,
      }))
      .sort((a, b) => b.count - a.count)

    const pData = [
      { name: 'Ativos', value: ativos, color: '#ea5543' },
      { name: 'Inativos', value: inativos, color: '#f9c3ad' },
    ]

    const uniqueSectors = new Set(filteredColabs.map((c) => c.setor_id).filter(Boolean)).size

    return {
      totalColaboradores: filteredColabs.length,
      totalSetores: setor === 'todos' ? setores.length : uniqueSectors,
      totalAtivos: ativos,
      totalInativos: inativos,
      contratosVigentes: vigentes,
      contratosVencidos: vencidos,
      barData: bData,
      pieData: pData,
    }
  }, [colaboradores, setores, setor, date])

  const metrics = [
    {
      title: 'Total Colaboradores',
      value: totalColaboradores.toString(),
      desc: 'Registros no sistema',
      icon: Users,
      color: '#ea5543',
    },
    {
      title: 'Total Setores',
      value: totalSetores.toString(),
      desc: 'Departamentos ativos',
      icon: Building2,
      color: '#ee725f',
    },
    {
      title: 'Colab. Ativos',
      value: totalAtivos.toString(),
      desc: 'Atualmente trabalhando',
      icon: UserCheck,
      color: '#ea5543',
    },
    {
      title: 'Colab. Inativos',
      value: totalInativos.toString(),
      desc: 'Desligados ou afastados',
      icon: UserMinus,
      color: '#f9c3ad',
    },
    {
      title: 'Contratos Vigentes',
      value: contratosVigentes.toString(),
      desc: 'Vínculos ativos',
      icon: FileText,
      color: '#ea5543',
    },
    {
      title: 'Contratos Vencidos',
      value: contratosVencidos.toString(),
      desc: 'Vínculos encerrados',
      icon: FileX,
      color: '#f9c3ad',
    },
  ]

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in pb-8">
        <div className="flex flex-col space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="flex items-center space-x-4 mb-6">
          <Skeleton className="h-16 w-full sm:w-[300px]" />
          <Skeleton className="h-16 w-full sm:w-[250px]" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[400px] w-full" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Dashboard RH</h2>
        <p className="text-muted-foreground">
          Visão geral e indicadores estratégicos da organização.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6 p-4 border rounded-lg bg-card text-card-foreground shadow-sm">
        <div className="flex flex-col gap-1.5 flex-1 max-w-[300px]">
          <label className="text-sm font-medium text-foreground">Período de Contratação</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={'outline'}
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !date && 'text-muted-foreground',
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                  date.to ? (
                    <>
                      {format(date.from, 'dd/MM/yyyy')} - {format(date.to, 'dd/MM/yyyy')}
                    </>
                  ) : (
                    format(date.from, 'dd/MM/yyyy')
                  )
                ) : (
                  <span>Todos os períodos</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex flex-col gap-1.5 flex-1 max-w-[250px]">
          <label className="text-sm font-medium text-foreground">Setor</label>
          <Select value={setor} onValueChange={setSetor}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione um setor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os setores</SelectItem>
              {setores.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5 justify-end">
          <Button
            variant="ghost"
            onClick={() => {
              setDate(undefined)
              setSetor('todos')
            }}
            className="text-muted-foreground"
            disabled={!date && setor === 'todos'}
          >
            Limpar Filtros
          </Button>
        </div>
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
            {barData.length > 0 ? (
              <ChartContainer
                config={{ count: { label: 'Colaboradores', color: '#ea5543' } }}
                className="h-[300px] w-full"
              >
                <BarChart data={barData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="setor"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />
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
    </div>
  )
}
