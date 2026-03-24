import { useEffect, useState, useMemo } from 'react'
import { supabase } from '@/lib/supabase/client'
import { DateRange } from 'react-day-picker'
import { format } from 'date-fns'
import { CalendarIcon, Users, Building2, UserCheck, UserMinus, FileText, FileX } from 'lucide-react'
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
import DashboardMetrics, { MetricItem } from './DashboardMetrics'
import DashboardCharts from './DashboardCharts'

export default function DashboardTab() {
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
            *, setor:setores!colaboradores_setor_id_fkey(id, nome),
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
    if (setor !== 'todos') filteredColabs = filteredColabs.filter((c) => c.setor_id === setor)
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
    let ativos = 0,
      inativos = 0,
      vigentes = 0,
      vencidos = 0
    const counts: Record<string, number> = {}

    filteredColabs.forEach((c) => {
      let hasActiveContract = false
      const contracts = c._validContracts || []
      if (contracts.length === 0) {
        inativos++
      } else {
        contracts.forEach((hc: any) => {
          if (!hc.data_desligamento || hc.data_desligamento >= today) {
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
      .map(([s, count]) => ({ setor: s, count }))
      .sort((a, b) => b.count - a.count)
    const pData = [
      { name: 'Ativos', value: ativos, color: '#ea5543' },
      { name: 'Inativos', value: inativos, color: '#f9c3ad' },
    ]

    return {
      totalColaboradores: filteredColabs.length,
      totalSetores:
        setor === 'todos'
          ? setores.length
          : new Set(filteredColabs.map((c) => c.setor_id).filter(Boolean)).size,
      totalAtivos: ativos,
      totalInativos: inativos,
      contratosVigentes: vigentes,
      contratosVencidos: vencidos,
      barData: bData,
      pieData: pData,
    }
  }, [colaboradores, setores, setor, date])

  const metrics: MetricItem[] = [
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
      <div className="space-y-6">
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
    <div className="space-y-6">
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

      <DashboardMetrics metrics={metrics} />
      <DashboardCharts
        barData={barData}
        pieData={pieData}
        totalAtivos={totalAtivos}
        totalInativos={totalInativos}
      />
    </div>
  )
}
