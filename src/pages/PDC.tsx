import { useState, useEffect, useMemo, useRef } from 'react'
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
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceArea,
  Cell,
  Legend,
  BarChart,
  Bar,
  LabelList,
} from 'recharts'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Target,
  Activity,
  TrendingUp,
  AlertCircle,
  Check,
  ChevronsUpDown,
  X,
  Grip,
  Download,
  Loader2,
  Calendar as CalendarIcon,
  Briefcase,
  Building,
  BookOpen,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import { ptBR } from 'date-fns/locale'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/hooks/use-toast'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  if (!dateStr.includes('T')) {
    d.setMinutes(d.getMinutes() + d.getTimezoneOffset())
  }
  return d.toLocaleDateString('pt-BR')
}

const RADAR_COLORS = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
  '#ef4444',
  '#6366f1',
  '#84cc16',
]

const NINE_BOXES = [
  { x1: 0, x2: 3.33, y1: 0, y2: 3.33, fill: '#fee2e2', color: '#991b1b', label: 'Risco' },
  { x1: 3.33, x2: 6.66, y1: 0, y2: 3.33, fill: '#fef9c3', color: '#854d0e', label: 'Efetivo' },
  {
    x1: 6.66,
    x2: 10,
    y1: 0,
    y2: 3.33,
    fill: '#dcfce7',
    color: '#166534',
    label: 'Alto Desempenho',
  },
  {
    x1: 0,
    x2: 3.33,
    y1: 3.33,
    y2: 6.66,
    fill: '#fef9c3',
    color: '#854d0e',
    label: 'Subaproveitado',
  },
  {
    x1: 3.33,
    x2: 6.66,
    y1: 3.33,
    y2: 6.66,
    fill: '#fef9c3',
    color: '#854d0e',
    label: 'Mantenedor',
  },
  {
    x1: 6.66,
    x2: 10,
    y1: 3.33,
    y2: 6.66,
    fill: '#dcfce7',
    color: '#166534',
    label: 'Forte Desempenho',
  },
  { x1: 0, x2: 3.33, y1: 6.66, y2: 10, fill: '#fef9c3', color: '#854d0e', label: 'Enigma' },
  {
    x1: 3.33,
    x2: 6.66,
    y1: 6.66,
    y2: 10,
    fill: '#dcfce7',
    color: '#166534',
    label: 'Alto Potencial',
  },
  { x1: 6.66, x2: 10, y1: 6.66, y2: 10, fill: '#bbf7d0', color: '#166534', label: 'Talento' },
]

const RadarLegend = ({
  members,
  highlightedColab,
  setHighlightedColab,
  toggleColaborador,
}: {
  members: any[]
  highlightedColab: string | null
  setHighlightedColab: (id: string | null) => void
  toggleColaborador: (id: string) => void
}) => {
  if (!members || members.length === 0) return null

  return (
    <div className="flex flex-wrap justify-center gap-2 mt-4 pt-4 border-t border-border/50 min-h-[60px] items-center">
      {members.map((member: any, index: number) => {
        const isHighlighted = highlightedColab === member.id
        const isFaded = highlightedColab !== null && highlightedColab !== member.id

        return (
          <div
            key={`legend-item-${index}`}
            className={cn(
              'flex items-center gap-2 cursor-pointer transition-all duration-200 p-1.5 px-3 rounded-full hover:bg-muted/50 border border-transparent origin-center',
              isHighlighted ? 'bg-muted shadow-sm border-border z-10' : '',
              isFaded ? 'opacity-40 grayscale' : 'opacity-100',
            )}
            onMouseEnter={() => setHighlightedColab(member.id)}
            onMouseLeave={() => setHighlightedColab(null)}
            onClick={() => toggleColaborador(member.id)}
          >
            <div className="flex items-center justify-center relative shrink-0">
              <Avatar className="h-6 w-6 border-2" style={{ borderColor: member.color }}>
                <AvatarFallback
                  className="text-[9px] bg-background font-bold"
                  style={{ color: member.color }}
                >
                  {member.nome.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div
                className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-background shadow-sm"
                style={{ backgroundColor: member.color }}
              />
            </div>
            <span
              className="text-xs font-medium text-foreground select-none truncate max-w-[120px]"
              title={member.nome}
            >
              {member.nome}
            </span>
          </div>
        )
      })}
    </div>
  )
}

const CustomScatterTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div className="bg-card text-card-foreground p-3 border rounded-lg shadow-sm text-sm flex flex-col gap-2 z-50 relative pointer-events-none">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8 border-2" style={{ borderColor: data.color }}>
            <AvatarFallback
              className="text-[10px] bg-background font-bold"
              style={{ color: data.color }}
            >
              {data.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <p className="font-semibold">{data.name}</p>
        </div>
        <div>
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            Performance: <span className="font-medium text-foreground">{data.x.toFixed(1)}</span>
          </p>
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            Potencial: <span className="font-medium text-foreground">{data.y.toFixed(1)}</span>
          </p>
        </div>
      </div>
    )
  }
  return null
}

const CustomBarTooltip = ({ active, payload, dataKeyName }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    const color = payload[0].fill
    return (
      <div className="bg-card text-card-foreground p-3 border rounded-lg shadow-sm text-sm flex flex-col gap-2 z-50 relative pointer-events-none">
        <div className="font-semibold mb-1 max-w-[200px] break-words leading-tight">
          {data[dataKeyName]}
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-muted-foreground">
            Média:{' '}
            <span className="font-medium text-foreground">{Number(data.media).toFixed(1)}</span>
          </span>
        </div>
      </div>
    )
  }
  return null
}

const CustomScatterShape = (props: any) => {
  const { cx, cy, payload, highlightedColab } = props
  if (cx === undefined || cy === undefined) return null

  const name = payload?.name || 'C'
  const id = payload?.id
  const initials = name.substring(0, 2).toUpperCase()
  const color = payload?.color || 'hsl(var(--primary))'

  const isHighlighted = highlightedColab === id
  const isFaded = highlightedColab !== null && highlightedColab !== id

  return (
    <g
      transform={`translate(${cx},${cy})`}
      className="transition-all duration-300 ease-in-out cursor-pointer"
      style={{ opacity: isFaded ? 0.3 : 1 }}
    >
      <circle
        r={14}
        fill="hsl(var(--background))"
        stroke={color}
        strokeWidth={2}
        className="transition-all duration-300"
      />
      <circle
        r={isHighlighted ? 18 : 0}
        fill={color}
        fillOpacity={0.2}
        stroke="none"
        className="transition-all duration-300 pointer-events-none"
      />
      <text
        x={0}
        y={0}
        dy={4}
        textAnchor="middle"
        fill={color}
        fontSize={10}
        fontWeight="bold"
        className="transition-all duration-300 pointer-events-none select-none"
      >
        {initials}
      </text>
    </g>
  )
}

const RankingList = ({
  title,
  icon: Icon,
  data,
  dataKey,
  colorClass,
  highlightedColab,
  setHighlightedColab,
  toggleColaborador,
}: {
  title: string
  icon: any
  data: any[]
  dataKey: string
  colorClass: string
  highlightedColab: string | null
  setHighlightedColab: (id: string | null) => void
  toggleColaborador: (id: string) => void
}) => {
  const [search, setSearch] = useState('')
  const filtered = data
    .filter((d) => d.nome.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b[dataKey] - a[dataKey])

  const average = useMemo(() => {
    if (data.length === 0) return 0
    return data.reduce((acc, item) => acc + item[dataKey], 0) / data.length
  }, [data, dataKey])

  const getColor = (val: number) => {
    if (val >= 6) return '#22c55e'
    if (val >= 4) return '#eab308'
    return '#ef4444'
  }

  return (
    <Card className="flex flex-col h-[480px] shadow-sm">
      <CardHeader className="pb-3 shrink-0">
        <CardTitle className="text-base flex items-center gap-2">
          <Icon className="h-4 w-4" style={{ color: colorClass }} />
          {title}
        </CardTitle>
        <Input
          placeholder="Filtrar colaborador..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-8 text-sm mt-2"
        />
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden flex flex-col gap-3 pb-4">
        {data.length > 0 && (
          <div className="bg-muted/40 p-2.5 rounded-md border border-border/50 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-5 flex justify-center">
                <Target className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="text-xs font-semibold text-muted-foreground mb-1">
                  Média da Equipe
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 opacity-75"
                    style={{
                      width: `${(average / 10) * 100}%`,
                      backgroundColor: getColor(average),
                    }}
                  />
                </div>
              </div>
              <div
                className="font-bold text-sm tabular-nums w-8 text-right opacity-80"
                style={{ color: getColor(average) }}
              >
                {average.toFixed(1)}
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto pr-2 space-y-2">
          {filtered.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground mt-10">
              Nenhum colaborador encontrado
            </div>
          ) : (
            filtered.map((item, idx) => {
              const itemValue = item[dataKey]
              return (
                <div
                  key={item.id}
                  className={cn(
                    'flex items-center gap-3 p-1.5 -mx-1.5 rounded-md cursor-pointer transition-colors hover:bg-muted/50',
                    highlightedColab === item.id ? 'bg-muted ring-1 ring-border shadow-sm' : '',
                    highlightedColab !== null && highlightedColab !== item.id
                      ? 'opacity-40 grayscale'
                      : 'opacity-100',
                  )}
                  onMouseEnter={() => setHighlightedColab(item.id)}
                  onMouseLeave={() => setHighlightedColab(null)}
                  onClick={() => toggleColaborador(item.id)}
                >
                  <div className="w-5 text-right font-bold text-muted-foreground text-xs">
                    {idx + 1}º
                  </div>
                  <Avatar className="h-8 w-8 shrink-0 border-2" style={{ borderColor: item.color }}>
                    <AvatarFallback
                      className="text-[10px] bg-background font-bold"
                      style={{ color: item.color }}
                    >
                      {item.nome.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 overflow-hidden">
                    <div className="text-sm font-medium truncate select-none" title={item.nome}>
                      {item.nome}
                    </div>
                    <div className="w-full bg-muted/50 rounded-full h-1.5 mt-1.5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(itemValue / 10) * 100}%`,
                          backgroundColor: getColor(itemValue),
                        }}
                      />
                    </div>
                  </div>
                  <div
                    className="font-bold text-sm tabular-nums w-8 text-right"
                    style={{ color: getColor(itemValue) }}
                  >
                    {itemValue.toFixed(1)}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const RadarTooltipPortal = ({
  radarHoveredColab,
  teamData,
}: {
  radarHoveredColab: string | null
  teamData: any
}) => {
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!radarHoveredColab) return

    const handleMouseMove = (e: MouseEvent) => {
      if (tooltipRef.current) {
        let x = e.clientX + 15
        let y = e.clientY + 15

        const tooltipRect = tooltipRef.current.getBoundingClientRect()
        if (x + tooltipRect.width > window.innerWidth) {
          x = e.clientX - tooltipRect.width - 10
        }
        if (y + tooltipRect.height > window.innerHeight) {
          y = e.clientY - tooltipRect.height - 10
        }

        tooltipRef.current.style.transform = `translate(${x}px, ${y}px)`
        tooltipRef.current.style.opacity = '1'
        tooltipRef.current.style.visibility = 'visible'
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [radarHoveredColab])

  if (!radarHoveredColab) return null

  const activeColab = teamData.members.find((m: any) => m.id === radarHoveredColab)
  if (!activeColab) return null

  return (
    <div
      ref={tooltipRef}
      className="fixed top-0 left-0 pointer-events-none z-[100] bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 text-foreground border rounded-lg shadow-xl p-3 text-sm flex flex-col gap-2 min-w-[200px] transition-opacity duration-200"
      style={{ opacity: 0, visibility: 'hidden' }}
    >
      <div className="flex items-center gap-2 mb-1">
        <Avatar className="h-8 w-8 border-2" style={{ borderColor: activeColab.color }}>
          <AvatarFallback
            className="text-[10px] bg-background font-bold"
            style={{ color: activeColab.color }}
          >
            {activeColab.nome.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="font-semibold leading-tight">{activeColab.nome}</div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
        <div className="text-muted-foreground">Performance:</div>
        <div className="font-medium text-right" style={{ color: '#3b82f6' }}>
          {activeColab.performance.toFixed(1)}
        </div>

        <div className="text-muted-foreground">Potencial:</div>
        <div className="font-medium text-right" style={{ color: '#10b981' }}>
          {activeColab.potencial.toFixed(1)}
        </div>

        <div className="text-muted-foreground">Média Geral:</div>
        <div className="font-medium text-right" style={{ color: '#8b5cf6' }}>
          {activeColab.mediaGeral.toFixed(1)}
        </div>
      </div>
    </div>
  )
}

export default function PDC() {
  const { user } = useAuth()
  const [gestores, setGestores] = useState<any[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const { toast } = useToast()

  const handleExportPDF = async () => {
    if (!isFilterValid || !hasCompletedEvals) return

    try {
      setIsExporting(true)

      const tables: any[] = []

      const pendentesNoPrazo = stats.pendentes - stats.atrasadas

      tables.push({
        title: 'Status das Avaliações (PDIs)',
        headers: ['Total', 'Concluídas', 'Pendentes', 'Atrasadas'],
        widths: ['*', '*', '*', '*'],
        rows: [
          [
            { text: stats.total.toString(), bold: true, alignment: 'center' },
            {
              text: stats.concluidas.toString(),
              color: '#16a34a',
              bold: true,
              alignment: 'center',
            },
            {
              text: pendentesNoPrazo.toString(),
              color: '#d97706',
              bold: true,
              alignment: 'center',
            },
            { text: stats.atrasadas.toString(), color: '#dc2626', bold: true, alignment: 'center' },
          ],
        ],
      })

      tables.push({
        title: 'Ranking Geral da Equipe',
        headers: ['Colaborador', 'Performance', 'Potencial', 'Média Geral'],
        widths: ['*', 'auto', 'auto', 'auto'],
        rows: [...teamData.members]
          .sort((a, b) => b.mediaGeral - a.mediaGeral)
          .map((m: any, idx: number) => [
            `${idx + 1}º ${m.nome}`,
            {
              text: m.performance.toFixed(1),
              color: getPrintColor(m.performance),
              bold: true,
              alignment: 'center',
            },
            {
              text: m.potencial.toFixed(1),
              color: getPrintColor(m.potencial),
              bold: true,
              alignment: 'center',
            },
            {
              text: m.mediaGeral.toFixed(1),
              color: getPrintColor(m.mediaGeral),
              bold: true,
              alignment: 'center',
            },
          ]),
      })

      const dims = Array.from(new Set(teamData.dimensoes)) as string[]

      if (dims.length > 0) {
        tables.push({
          title: 'Médias de Dimensões por Colaborador',
          headers: ['Colaborador', ...dims],
          widths: ['*', ...dims.map(() => 'auto')],
          rows: teamData.members.map((m: any) => {
            return [
              m.nome,
              ...dims.map((d: string) => ({
                text: m.dimMedias[d] ? m.dimMedias[d].toFixed(1) : '-',
                color: m.dimMedias[d] ? getPrintColor(m.dimMedias[d]) : '#374151',
                bold: true,
                alignment: 'center',
              })),
            ]
          }),
        })
      }

      tables.push({
        title: 'Média Geral por Dimensões (Toda a Equipe)',
        headers: ['Dimensão', 'Média Equipe'],
        widths: ['*', 'auto'],
        rows: teamAggregates.dimMedias.map((d: any) => [
          d.nome,
          {
            text: d.media.toFixed(1),
            color: getPrintColor(d.media),
            bold: true,
            alignment: 'center',
          },
        ]),
      })

      tables.push({
        title: 'Média Geral por Critérios (Toda a Equipe)',
        headers: ['Critério', 'Média Equipe'],
        widths: ['*', 'auto'],
        rows: teamAggregates.critMedias.map((c: any) => [
          c.titulo,
          {
            text: c.media.toFixed(1),
            color: getPrintColor(c.media),
            bold: true,
            alignment: 'center',
          },
        ]),
      })

      const avaliadorNome = avaliadorDetails?.colab?.nome || 'Avaliador'
      const initials = avaliadorNome.substring(0, 2).toUpperCase()
      const avatarSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><circle cx="30" cy="30" r="30" fill="#fde8e8"/><text x="30" y="38" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="bold" fill="#ea5543">${initials}</text></svg>`

      const setorObj = Array.isArray(avaliadorDetails?.setor?.setores)
        ? avaliadorDetails?.setor?.setores[0]
        : avaliadorDetails?.setor?.setores
      const cargoObj = Array.isArray(avaliadorDetails?.cargo?.descritivos_funcao)
        ? avaliadorDetails?.cargo?.descritivos_funcao[0]
        : avaliadorDetails?.cargo?.descritivos_funcao

      const infoArr: any[] = [
        {
          label: 'Avaliador Responsável',
          value: avaliadorNome,
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
        },
        {
          label: 'Setor do Avaliador',
          value: setorObj?.nome || '-',
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>',
        },
        {
          label: 'Cargo do Avaliador',
          value: cargoObj?.nome || '-',
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
        },
      ]

      if (selectedColaboradores.length > 0) {
        infoArr.push({
          label: 'Colaboradores Filtrados',
          value: selectedColaboradores
            .map((id) => availableColaboradores.find((c) => c.id === id)?.nome)
            .filter(Boolean)
            .join(', '),
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
        })
      }

      if (date?.from) {
        const periodoStr = date.to
          ? `${format(date.from, 'dd/MM/yyyy')} a ${format(date.to, 'dd/MM/yyyy')}`
          : format(date.from, 'dd/MM/yyyy')

        infoArr.push({
          label: 'Período',
          value: periodoStr,
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
        })
      }

      if (filterGestor) {
        infoArr.push({
          label: 'Perfil Filtrado',
          value: filterGestor === 'yes' ? 'Apenas Gestores' : 'Apenas Não Gestores',
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
        })
      }

      if (selectedSetores.length > 0) {
        infoArr.push({
          label: 'Setores Filtrados',
          value: selectedSetores
            .map((id) => setores.find((s) => s.id === id)?.nome)
            .filter(Boolean)
            .join(', '),
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>',
        })
      }

      const payload = {
        title: 'Relatório do Plano de Desenvolvimento Coletivo',
        avatar: { svg: avatarSvg, width: 60 },
        info: infoArr,
        tables,
      }

      const {
        data: { session },
      } = await supabase.auth.getSession()

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-pdf`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify(payload),
        },
      )

      if (!response.ok) {
        throw new Error('Falha ao gerar o PDF.')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `PDC_Equipe_${new Date().toISOString().split('T')[0]}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: 'Sucesso',
        description: 'PDF gerado e baixado com sucesso.',
        className: 'bg-[#16a34a] text-white border-none',
      })
    } catch (err: any) {
      console.error(err)
      toast({
        title: 'Erro',
        description:
          err.message || 'Não foi possível gerar o relatório. Tente novamente mais tarde.',
        className: 'bg-[#ea5543] text-white border-none',
      })
    } finally {
      setIsExporting(false)
    }
  }

  const [setores, setSetores] = useState<any[]>([])
  const [selectedAvaliador, setSelectedAvaliador] = useState<string>('')
  const [selectedColaboradores, setSelectedColaboradores] = useState<string[]>([])
  const [selectedSetores, setSelectedSetores] = useState<string[]>([])
  const [filterGestor, setFilterGestor] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [rawAvaliacoes, setRawAvaliacoes] = useState<any[]>([])
  const [openAvaliador, setOpenAvaliador] = useState(false)
  const [highlightedColab, setHighlightedColab] = useState<string | null>(null)
  const [radarHoveredColab, setRadarHoveredColab] = useState<string | null>(null)
  const [date, setDate] = useState<DateRange | undefined>()
  const [avaliadorDetails, setAvaliadorDetails] = useState<any>(null)

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [gestoresRes, setoresRes] = await Promise.all([
          supabase
            .from('colaboradores')
            .select('id, nome, email')
            .eq('eh_gestor', true)
            .eq('status', 'Ativo')
            .order('nome'),
          supabase.from('setores').select('id, nome').eq('ativo', true).order('nome'),
        ])

        if (setoresRes.data) setSetores(setoresRes.data)

        if (gestoresRes.data && gestoresRes.data.length > 0) {
          setGestores(gestoresRes.data)
          const currentUserColab = user
            ? gestoresRes.data.find((g: any) => g.email === user.email)
            : null
          if (currentUserColab) {
            setSelectedAvaliador(currentUserColab.id)
          }
        }
      } catch (error) {
        console.error(error)
      }
    }
    loadInitialData()
  }, [user])

  useEffect(() => {
    setSelectedColaboradores([])
  }, [filterGestor])

  useEffect(() => {
    if (!selectedAvaliador) {
      setRawAvaliacoes([])
      setAvaliadorDetails(null)
      return
    }

    async function fetchTeamData() {
      setLoading(true)
      try {
        const query = supabase
          .from('avaliacoes')
          .select(
            `
            id, ciclo, data_vencimento, data_limite, created_at, status,
            colaborador:colaboradores!avaliacoes_colaborador_id_fkey(
              id, nome, status, eh_gestor,
              historico_setores(setor_id, status, setor:setores(id, nome))
            ),
            respostas:respostas_avaliacao(
              nota,
              criterio:criterios_avaliacao(
                id,
                titulo,
                dimensao:dimensoes_avaliacao(id, nome, tipo_dimensao, peso)
              )
            )
          `,
          )
          .eq('gestor_id', selectedAvaliador)

        const [{ data: colab }, { data: setor }, { data: cargo }, { data: contrato }] =
          await Promise.all([
            supabase.from('colaboradores').select('*').eq('id', selectedAvaliador).single(),
            supabase
              .from('historico_setores')
              .select(
                'data_ingresso, setores(nome, gestor_id, gestor:colaboradores!setores_gestor_id_fkey(nome))',
              )
              .eq('colaborador_id', selectedAvaliador)
              .eq('status', 'Ativo')
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase
              .from('historico_cargos')
              .select('data_ingresso, descritivos_funcao(nome, cbo)')
              .eq('colaborador_id', selectedAvaliador)
              .eq('status', 'Ativo')
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase
              .from('historico_contratos')
              .select('data_contratacao')
              .eq('colaborador_id', selectedAvaliador)
              .eq('status', 'Ativo')
              .order('data_contratacao', { ascending: false })
              .limit(1)
              .maybeSingle(),
          ])

        setAvaliadorDetails({ colab, setor, cargo, contrato })

        const { data: avData } = await query
        setRawAvaliacoes(avData || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchTeamData()
    setSelectedColaboradores([])
    setSelectedSetores([])
  }, [selectedAvaliador])

  const toggleColaborador = (id: string) => {
    setSelectedColaboradores((prev) => {
      if (prev.length === 0) {
        return [id]
      }
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id)
      }
      return [...prev, id]
    })
  }

  const availableColaboradores = useMemo(() => {
    const map = new Map()
    rawAvaliacoes.forEach((av) => {
      const colab = Array.isArray(av.colaborador) ? av.colaborador[0] : av.colaborador
      if (colab && colab.status === 'Ativo') {
        if (filterGestor === 'yes' && !colab.eh_gestor) return
        if (filterGestor === 'no' && colab.eh_gestor) return

        map.set(colab.id, colab)
      }
    })
    return Array.from(map.values())
      .sort((a: any, b: any) => a.nome.localeCompare(b.nome))
      .map((c: any, i: number) => ({
        ...c,
        color: RADAR_COLORS[i % RADAR_COLORS.length],
      }))
  }, [rawAvaliacoes, filterGestor])

  const filteredAvaliacoes = useMemo(() => {
    return rawAvaliacoes.filter((av) => {
      const colab = Array.isArray(av.colaborador) ? av.colaborador[0] : av.colaborador
      if (!colab || colab.status !== 'Ativo') return false

      if (selectedColaboradores.length > 0 && !selectedColaboradores.includes(colab.id))
        return false

      if (selectedSetores.length > 0) {
        const activeSetor = colab.historico_setores?.find((s: any) => s.status === 'Ativo')
        if (!activeSetor || !selectedSetores.includes(activeSetor.setor_id)) return false
      }

      if (filterGestor === 'yes' && !colab.eh_gestor) return false
      if (filterGestor === 'no' && colab.eh_gestor) return false

      if (date?.from && av.data_vencimento) {
        const vDate = new Date(av.data_vencimento + 'T12:00:00Z')
        const fromDate = new Date(date.from)
        fromDate.setHours(0, 0, 0, 0)
        if (vDate < fromDate) return false
      }
      if (date?.to && av.data_vencimento) {
        const vDate = new Date(av.data_vencimento + 'T12:00:00Z')
        const toDate = new Date(date.to)
        toDate.setHours(23, 59, 59, 999)
        if (vDate > toDate) return false
      }

      return true
    })
  }, [rawAvaliacoes, selectedColaboradores, selectedSetores, filterGestor, date])

  const stats = useMemo(() => {
    const concluidas = filteredAvaliacoes.filter((av) => av.status === 'Concluído').length
    const pendentes = filteredAvaliacoes.filter((av) => av.status === 'Pendente').length
    const today = new Date().toISOString().split('T')[0]
    const atrasadas = filteredAvaliacoes.filter(
      (av) => av.status === 'Pendente' && av.data_limite && av.data_limite < today,
    ).length

    return {
      concluidas,
      pendentes,
      atrasadas,
      total: concluidas + pendentes,
    }
  }, [filteredAvaliacoes])

  const teamData = useMemo(() => {
    const membersMap = new Map()
    const dimensoesSet = new Set<string>()

    filteredAvaliacoes.forEach((av: any) => {
      if (av.status !== 'Concluído') return

      const colab = Array.isArray(av.colaborador) ? av.colaborador[0] : av.colaborador
      if (!colab) return

      if (!membersMap.has(colab.id)) {
        membersMap.set(colab.id, {
          id: colab.id,
          nome: colab.nome,
          avaliacoes: [],
        })
      }
      membersMap.get(colab.id)!.avaliacoes.push(av)
    })

    const finalMembers = Array.from(membersMap.values()).map((member: any) => {
      const dimMap = new Map<
        string,
        { nome: string; tipo: string; peso: number; sum: number; count: number }
      >()

      member.avaliacoes.forEach((av: any) => {
        av.respostas?.forEach((r: any) => {
          if (r.nota == null) return
          const crit = Array.isArray(r.criterio) ? r.criterio[0] : r.criterio
          if (!crit) return
          const dim = Array.isArray(crit.dimensao) ? crit.dimensao[0] : crit.dimensao
          if (!dim || !dim.id) return

          if (!dimMap.has(dim.id)) {
            dimMap.set(dim.id, {
              nome: dim.nome,
              tipo: dim.tipo_dimensao || '',
              peso: dim.peso || 1,
              sum: 0,
              count: 0,
            })
          }
          const d = dimMap.get(dim.id)!
          d.sum += r.nota
          d.count += 1
          dimensoesSet.add(dim.nome)
        })
      })

      let perfSum = 0,
        perfWeight = 0,
        potSum = 0,
        potWeight = 0,
        totalWeightedSum = 0,
        totalWeight = 0

      const dimMedias: Record<string, number> = {}

      dimMap.forEach((d) => {
        if (d.count === 0) return
        const avg = d.sum / d.count
        dimMedias[d.nome] = avg

        totalWeightedSum += avg * d.peso
        totalWeight += d.peso

        if (d.tipo.toLowerCase().includes('potencial')) {
          potSum += avg * d.peso
          potWeight += d.peso
        } else {
          perfSum += avg * d.peso
          perfWeight += d.peso
        }
      })

      const performance = perfWeight > 0 ? perfSum / perfWeight : 0
      const potencial = potWeight > 0 ? potSum / potWeight : 0
      const mediaGeral = totalWeight > 0 ? totalWeightedSum / totalWeight : 0

      const baseColab = availableColaboradores.find((c: any) => c.id === member.id)
      const color = baseColab?.color || RADAR_COLORS[0]

      return {
        id: member.id,
        nome: member.nome,
        performance: Number(performance.toFixed(2)),
        potencial: Number(potencial.toFixed(2)),
        mediaGeral: Number(mediaGeral.toFixed(2)),
        dimMedias,
        color,
      }
    })

    const radarData = Array.from(dimensoesSet).map((dimName) => {
      const row: any = { subject: dimName, fullMark: 10 }
      finalMembers.forEach((m) => {
        row[m.id] = m.dimMedias[dimName] || 0
      })
      return row
    })

    return {
      members: finalMembers,
      radarData,
      dimensoes: Array.from(dimensoesSet).sort(),
    }
  }, [filteredAvaliacoes, availableColaboradores])

  const radarConfig = useMemo(() => {
    const cfg: any = {}
    teamData.members.forEach((m) => {
      cfg[m.id] = { label: m.nome, color: m.color }
    })
    return cfg
  }, [teamData.members])

  const nineBoxData = useMemo(() => {
    return teamData.members.map((m) => ({
      x: m.performance,
      y: m.potencial,
      name: m.nome,
      id: m.id,
      color: m.color,
    }))
  }, [teamData.members])

  const teamAggregates = useMemo(() => {
    const dimStats = new Map<string, { nome: string; sum: number; count: number }>()
    const critStats = new Map<string, { titulo: string; sum: number; count: number }>()

    filteredAvaliacoes.forEach((av: any) => {
      if (av.status !== 'Concluído') return
      av.respostas?.forEach((r: any) => {
        if (r.nota == null) return
        const crit = Array.isArray(r.criterio) ? r.criterio[0] : r.criterio
        if (!crit) return

        if (!critStats.has(crit.id)) {
          critStats.set(crit.id, { titulo: crit.titulo || 'Sem título', sum: 0, count: 0 })
        }
        const cStat = critStats.get(crit.id)!
        cStat.sum += r.nota
        cStat.count += 1

        const dim = Array.isArray(crit.dimensao) ? crit.dimensao[0] : crit.dimensao
        if (!dim || !dim.id) return

        if (!dimStats.has(dim.id)) {
          dimStats.set(dim.id, { nome: dim.nome || 'Sem nome', sum: 0, count: 0 })
        }
        const dStat = dimStats.get(dim.id)!
        dStat.sum += r.nota
        dStat.count += 1
      })
    })

    const dimMedias = Array.from(dimStats.values())
      .map((d) => ({ nome: d.nome, media: d.sum / d.count }))
      .sort((a, b) => b.media - a.media)

    const critMedias = Array.from(critStats.values())
      .map((c) => ({ titulo: c.titulo, media: c.sum / c.count }))
      .sort((a, b) => b.media - a.media)

    return { dimMedias, critMedias }
  }, [filteredAvaliacoes])

  const isEmpty = filteredAvaliacoes.length === 0
  const hasCompletedEvals = teamData.members.length > 0
  const isFilterValid = selectedAvaliador !== '' && filterGestor !== ''

  const getPrintColor = (val: number) => {
    if (val >= 6) return '#16a34a'
    if (val >= 4) return '#d97706'
    return '#dc2626'
  }

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <RadarTooltipPortal radarHoveredColab={radarHoveredColab} teamData={teamData} />

      <div className="flex flex-col gap-6 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground text-left">
              Relatório do Plano de Desenvolvimento Coletivo
            </h2>
            <p className="text-muted-foreground text-left mt-1">
              Acompanhamento dinâmico de Rankings, Performance e Potencial da Equipe.
            </p>
          </div>
          {isFilterValid && hasCompletedEvals && (
            <Button
              onClick={handleExportPDF}
              variant="default"
              disabled={isExporting}
              className="w-full sm:w-auto shrink-0 print:hidden"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              {isExporting ? 'Gerando Relatório...' : 'Gerar Relatório'}
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-4 w-full print:hidden bg-card p-4 border rounded-xl shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Avaliador */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Avaliador <span className="text-red-500">*</span>
              </Label>
              <Popover open={openAvaliador} onOpenChange={setOpenAvaliador}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      'w-full justify-between bg-background px-3 font-normal',
                      !selectedAvaliador && 'text-muted-foreground',
                    )}
                    disabled={gestores.length === 0}
                  >
                    <span className="truncate">
                      {selectedAvaliador
                        ? gestores.find((g) => g.id === selectedAvaliador)?.nome ||
                          'Avaliador Selecionado'
                        : 'Selecione Avaliador'}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[280px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Buscar avaliador..." />
                    <CommandList>
                      <CommandEmpty>Nenhum avaliador encontrado.</CommandEmpty>
                      <CommandGroup>
                        {gestores.map((g) => (
                          <CommandItem
                            key={g.id}
                            value={`${g.nome} ${g.id}`}
                            onSelect={() => {
                              setSelectedAvaliador(g.id)
                              setOpenAvaliador(false)
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4',
                                selectedAvaliador === g.id ? 'opacity-100' : 'opacity-0',
                              )}
                            />
                            {g.nome}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Perfil */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Perfil <span className="text-red-500">*</span>
              </Label>
              <Select value={filterGestor} onValueChange={setFilterGestor}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Selecione o Perfil" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Apenas Gestores</SelectItem>
                  <SelectItem value="no">Apenas Não Gestores</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Colaborador */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Colaborador
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      'w-full justify-between bg-background px-3 font-normal',
                      selectedColaboradores.length === 0 && 'text-muted-foreground',
                    )}
                    disabled={!isFilterValid || availableColaboradores.length === 0}
                  >
                    <span className="truncate">
                      {selectedColaboradores.length > 0
                        ? `${selectedColaboradores.length} selecionado(s)`
                        : 'Filtrar...'}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[280px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Buscar colaborador..." />
                    <CommandList>
                      <CommandEmpty>Nenhum colaborador encontrado.</CommandEmpty>
                      <CommandGroup>
                        <CommandItem
                          value="all_colaboradores_reset"
                          onSelect={() => {
                            setSelectedColaboradores([])
                          }}
                        >
                          <Check
                            className={cn(
                              'mr-2 h-4 w-4',
                              selectedColaboradores.length === 0 ? 'opacity-100' : 'opacity-0',
                            )}
                          />
                          Limpar Filtro
                        </CommandItem>
                        {availableColaboradores.map((colab) => (
                          <CommandItem
                            key={colab.id}
                            value={`${colab.nome} ${colab.id}`}
                            onSelect={() => {
                              setSelectedColaboradores((prev) =>
                                prev.includes(colab.id)
                                  ? prev.filter((id) => id !== colab.id)
                                  : [...prev, colab.id],
                              )
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4',
                                selectedColaboradores.includes(colab.id)
                                  ? 'opacity-100'
                                  : 'opacity-0',
                              )}
                            />
                            {colab.nome}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Setor */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Setor
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      'w-full justify-between bg-background px-3 font-normal',
                      selectedSetores.length === 0 && 'text-muted-foreground',
                    )}
                    disabled={!isFilterValid || setores.length === 0}
                  >
                    <span className="truncate">
                      {selectedSetores.length > 0
                        ? `${selectedSetores.length} selecionado(s)`
                        : 'Filtrar...'}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[280px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Buscar setor..." />
                    <CommandList>
                      <CommandEmpty>Nenhum setor encontrado.</CommandEmpty>
                      <CommandGroup>
                        <CommandItem
                          value="all_setores_reset"
                          onSelect={() => {
                            setSelectedSetores([])
                          }}
                        >
                          <Check
                            className={cn(
                              'mr-2 h-4 w-4',
                              selectedSetores.length === 0 ? 'opacity-100' : 'opacity-0',
                            )}
                          />
                          Limpar Filtro
                        </CommandItem>
                        {setores.map((s) => (
                          <CommandItem
                            key={s.id}
                            value={`${s.nome} ${s.id}`}
                            onSelect={() => {
                              setSelectedSetores((prev) =>
                                prev.includes(s.id)
                                  ? prev.filter((id) => id !== s.id)
                                  : [...prev, s.id],
                              )
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4',
                                selectedSetores.includes(s.id) ? 'opacity-100' : 'opacity-0',
                              )}
                            />
                            {s.nome}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Período */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Período
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal bg-background',
                      !date && 'text-muted-foreground',
                    )}
                    disabled={!isFilterValid}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    <span className="truncate">
                      {date?.from ? (
                        date.to ? (
                          <>
                            {format(date.from, 'dd/MM/yyyy')} - {format(date.to, 'dd/MM/yyyy')}
                          </>
                        ) : (
                          format(date.from, 'dd/MM/yyyy')
                        )
                      ) : (
                        <span>Filtrar por período</span>
                      )}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate as any}
                    numberOfMonths={2}
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {(selectedColaboradores.length > 0 || selectedSetores.length > 0) && (
            <div className="flex flex-wrap gap-2 pt-2">
              {selectedColaboradores.map((id) => {
                const c = availableColaboradores.find((x) => x.id === id)
                return c ? (
                  <Badge
                    key={id}
                    variant="secondary"
                    className="flex items-center gap-1 px-3 py-1 font-normal text-sm"
                  >
                    {c.nome}
                    <button
                      onClick={() =>
                        setSelectedColaboradores((prev) => prev.filter((x) => x !== id))
                      }
                      className="ml-1 rounded-full hover:bg-muted p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ) : null
              })}
              {selectedSetores.map((id) => {
                const s = setores.find((x) => x.id === id)
                return s ? (
                  <Badge
                    key={`setor-${id}`}
                    variant="secondary"
                    className="flex items-center gap-1 px-3 py-1 font-normal text-sm"
                  >
                    Setor: {s.nome}
                    <button
                      onClick={() => setSelectedSetores((prev) => prev.filter((x) => x !== id))}
                      className="ml-1 rounded-full hover:bg-muted p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ) : null
              })}
            </div>
          )}
        </div>
      </div>

      {isFilterValid && avaliadorDetails && (
        <Card className="overflow-hidden flex-1 flex flex-col shadow-sm mb-6 print:hidden">
          <CardContent className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-4 border-primary/10 shadow-sm shrink-0">
                <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary">
                  {avaliadorDetails.colab?.nome.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start text-left">
                <h3 className="text-lg font-bold text-foreground mb-1 leading-tight line-clamp-2">
                  {avaliadorDetails.colab?.nome}
                </h3>
                <Badge
                  variant={avaliadorDetails.colab?.eh_gestor ? 'default' : 'secondary'}
                  className="text-[10px] px-1.5 py-0"
                >
                  {avaliadorDetails.colab?.eh_gestor ? 'Gestor' : 'Colaborador'}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-l pt-4 lg:pt-0 lg:pl-6 w-full lg:w-auto">
              <div className="flex items-center gap-3 bg-muted/30 p-3 rounded-lg">
                <CalendarIcon className="w-5 h-5 text-primary/60 shrink-0" />
                <div className="flex flex-col text-left">
                  <span className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider">
                    Data de Contrato
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    {formatDate(avaliadorDetails.contrato?.data_contratacao)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-muted/30 p-3 rounded-lg">
                <Building className="w-5 h-5 text-primary/60 shrink-0" />
                <div className="flex flex-col overflow-hidden text-left">
                  <span className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider">
                    Setor
                  </span>
                  <span
                    className="text-sm font-medium text-foreground truncate"
                    title={
                      Array.isArray(avaliadorDetails.setor?.setores)
                        ? avaliadorDetails.setor?.setores[0]?.nome
                        : avaliadorDetails.setor?.setores?.nome
                    }
                  >
                    {Array.isArray(avaliadorDetails.setor?.setores)
                      ? avaliadorDetails.setor?.setores[0]?.nome
                      : avaliadorDetails.setor?.setores?.nome || '-'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-muted/30 p-3 rounded-lg">
                <Briefcase className="w-5 h-5 text-primary/60 shrink-0" />
                <div className="flex flex-col overflow-hidden text-left">
                  <span className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider">
                    Cargo
                  </span>
                  <span
                    className="text-sm font-medium text-foreground truncate"
                    title={
                      Array.isArray(avaliadorDetails.cargo?.descritivos_funcao)
                        ? avaliadorDetails.cargo?.descritivos_funcao[0]?.nome
                        : avaliadorDetails.cargo?.descritivos_funcao?.nome
                    }
                  >
                    {Array.isArray(avaliadorDetails.cargo?.descritivos_funcao)
                      ? avaliadorDetails.cargo?.descritivos_funcao[0]?.nome
                      : avaliadorDetails.cargo?.descritivos_funcao?.nome || '-'}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!isFilterValid ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed print:hidden">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <CardTitle className="text-xl mb-2">Filtros Obrigatórios</CardTitle>
          <CardDescription>
            Por favor, selecione o Avaliador e o Perfil para visualizar o painel.
          </CardDescription>
        </Card>
      ) : loading ? (
        <div className="space-y-6 print:hidden">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-[450px] w-full" />
            <Skeleton className="h-[450px] w-full" />
            <Skeleton className="h-[450px] w-full" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-[500px] w-full" />
            <Skeleton className="h-[500px] w-full" />
          </div>
        </div>
      ) : isEmpty ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed print:hidden">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <CardTitle className="text-xl mb-2">Nenhum dado encontrado</CardTitle>
          <CardDescription>
            Não foram encontradas avaliações para os filtros selecionados.
          </CardDescription>
        </Card>
      ) : (
        <div className="print:hidden space-y-6 animate-fade-in mt-0">
          {hasCompletedEvals ? (
            <>
              {/* Horizontal Scrollable Collaborators */}
              <section className="bg-card text-card-foreground p-4 rounded-lg border shadow-sm space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    Filtrar por Colaborador
                  </h3>
                  {selectedColaboradores.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs"
                      onClick={() => setSelectedColaboradores([])}
                    >
                      Limpar Filtro
                    </Button>
                  )}
                </div>
                <ScrollArea className="w-full whitespace-nowrap">
                  <div className="flex w-max space-x-3 pb-4 pt-1 px-1">
                    {availableColaboradores.map((colab: any) => {
                      const isSelected = selectedColaboradores.includes(colab.id)
                      const hasAnySelection = selectedColaboradores.length > 0

                      return (
                        <div
                          key={`horizontal-${colab.id}`}
                          className={cn(
                            'group flex flex-col items-center gap-2 cursor-pointer transition-all duration-300 rounded-xl p-2 min-w-[110px] max-w-[140px]',
                            isSelected
                              ? 'bg-background shadow-sm ring-1 ring-border scale-105'
                              : 'hover:bg-muted/50 hover:scale-105',
                            hasAnySelection && !isSelected
                              ? 'opacity-50 grayscale hover:grayscale-0 hover:opacity-100'
                              : '',
                          )}
                          onClick={() => toggleColaborador(colab.id)}
                        >
                          <div className="relative">
                            <Avatar
                              className={cn(
                                'h-14 w-14 border-2 transition-all duration-300',
                                isSelected ? 'shadow-md' : '',
                              )}
                              style={{ borderColor: isSelected ? colab.color : 'transparent' }}
                            >
                              <AvatarFallback
                                className={cn(
                                  'font-bold text-lg',
                                  isSelected ? 'bg-background' : 'bg-muted',
                                )}
                                style={{ color: colab.color }}
                              >
                                {colab.nome.substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            {isSelected && (
                              <div
                                className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-background flex items-center justify-center text-background"
                                style={{ backgroundColor: colab.color }}
                              >
                                <Check className="h-3 w-3" />
                              </div>
                            )}
                          </div>
                          <span
                            className={cn(
                              'text-xs font-medium text-center line-clamp-2 w-full transition-colors leading-tight',
                              isSelected
                                ? 'text-foreground'
                                : 'text-muted-foreground group-hover:text-foreground',
                            )}
                            title={colab.nome}
                          >
                            {colab.nome}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                  <ScrollBar orientation="horizontal" className="h-2" />
                </ScrollArea>
              </section>

              {/* Status Section */}
              <section className="w-full">
                <Card className="shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          Status das Avaliações (PDIs)
                        </h3>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-2xl font-bold tabular-nums leading-none text-foreground">
                            {stats.total}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                            Total
                          </span>
                        </div>
                      </div>

                      {stats.total > 0 ? (
                        <>
                          <div className="w-full h-6 bg-muted/20 rounded-md overflow-hidden flex ring-1 ring-border/50">
                            {stats.concluidas > 0 && (
                              <div
                                style={{ width: `${(stats.concluidas / stats.total) * 100}%` }}
                                className="bg-[#16a34a] h-full hover:brightness-110 transition-all cursor-default flex items-center justify-center"
                                title={`Concluídas: ${stats.concluidas}`}
                              >
                                {(stats.concluidas / stats.total) * 100 >= 10 && (
                                  <span className="text-xs font-bold text-white drop-shadow-sm">
                                    {((stats.concluidas / stats.total) * 100).toFixed(0)}%
                                  </span>
                                )}
                              </div>
                            )}
                            {stats.pendentes - stats.atrasadas > 0 && (
                              <div
                                style={{
                                  width: `${((stats.pendentes - stats.atrasadas) / stats.total) * 100}%`,
                                }}
                                className="bg-[#ffc107] h-full hover:brightness-110 transition-all cursor-default flex items-center justify-center"
                                title={`Pendentes: ${stats.pendentes - stats.atrasadas}`}
                              >
                                {((stats.pendentes - stats.atrasadas) / stats.total) * 100 >=
                                  10 && (
                                  <span className="text-xs font-bold text-black drop-shadow-sm">
                                    {(
                                      ((stats.pendentes - stats.atrasadas) / stats.total) *
                                      100
                                    ).toFixed(0)}
                                    %
                                  </span>
                                )}
                              </div>
                            )}
                            {stats.atrasadas > 0 && (
                              <div
                                style={{ width: `${(stats.atrasadas / stats.total) * 100}%` }}
                                className="bg-[#ea5543] h-full hover:brightness-110 transition-all cursor-default flex items-center justify-center"
                                title={`Atrasadas: ${stats.atrasadas}`}
                              >
                                {(stats.atrasadas / stats.total) * 100 >= 10 && (
                                  <span className="text-xs font-bold text-white drop-shadow-sm">
                                    {((stats.atrasadas / stats.total) * 100).toFixed(0)}%
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-3 gap-3">
                            <div className="flex flex-col">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <div className="w-2 h-2 rounded-sm bg-[#16a34a]" />
                                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                                  Concluídas
                                </span>
                              </div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xl font-bold tabular-nums">
                                  {stats.concluidas}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <div className="w-2 h-2 rounded-sm bg-[#ffc107]" />
                                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                                  Pendentes
                                </span>
                              </div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xl font-bold tabular-nums">
                                  {stats.pendentes - stats.atrasadas}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <div className="w-2 h-2 rounded-sm bg-[#ea5543]" />
                                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                                  Atrasadas
                                </span>
                              </div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xl font-bold tabular-nums text-[#ea5543]">
                                  {stats.atrasadas}
                                </span>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-muted-foreground text-center py-4">
                          Nenhuma avaliação encontrada
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* Rankings Section */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <RankingList
                  title="Ranking de Performance"
                  icon={Activity}
                  data={teamData.members}
                  dataKey="performance"
                  colorClass="#3b82f6"
                  highlightedColab={highlightedColab}
                  setHighlightedColab={setHighlightedColab}
                  toggleColaborador={toggleColaborador}
                />
                <RankingList
                  title="Ranking de Potencial"
                  icon={TrendingUp}
                  data={teamData.members}
                  dataKey="potencial"
                  colorClass="#10b981"
                  highlightedColab={highlightedColab}
                  setHighlightedColab={setHighlightedColab}
                  toggleColaborador={toggleColaborador}
                />
                <RankingList
                  title="Ranking Média Geral"
                  icon={Grip}
                  data={teamData.members}
                  dataKey="mediaGeral"
                  colorClass="#8b5cf6"
                  highlightedColab={highlightedColab}
                  setHighlightedColab={setHighlightedColab}
                  toggleColaborador={toggleColaborador}
                />
              </section>

              {/* Matrix Section */}
              <section className="w-full">
                {/* Nine Box Chart */}
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" /> Matriz Nine-Box
                    </CardTitle>
                    <CardDescription>
                      Distribuição dos colaboradores ativos baseada em Performance e Potencial
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={{}} className="h-[450px] w-full aspect-auto">
                      <ScatterChart margin={{ top: 20, right: 20, bottom: 30, left: 30 }}>
                        <XAxis
                          type="number"
                          dataKey="x"
                          name="Performance"
                          domain={[0, 10]}
                          ticks={[0, 3.33, 6.66, 10]}
                          label={{
                            value: 'Performance',
                            position: 'insideBottom',
                            offset: -20,
                            fill: 'hsl(var(--muted-foreground))',
                            fontSize: 12,
                          }}
                        />
                        <YAxis
                          type="number"
                          dataKey="y"
                          name="Potencial"
                          domain={[0, 10]}
                          ticks={[0, 3.33, 6.66, 10]}
                          label={{
                            value: 'Potencial',
                            angle: -90,
                            position: 'insideLeft',
                            offset: -10,
                            fill: 'hsl(var(--muted-foreground))',
                            fontSize: 12,
                          }}
                        />
                        <CartesianGrid />
                        {NINE_BOXES.map((box, i) => (
                          <ReferenceArea
                            key={i}
                            x1={box.x1}
                            x2={box.x2}
                            y1={box.y1}
                            y2={box.y2}
                            fill={box.fill}
                            strokeOpacity={0}
                            label={{
                              value: box.label,
                              position: 'inside',
                              fill: box.color,
                              fontSize: 12,
                              fontWeight: 500,
                              opacity: 0.7,
                            }}
                          />
                        ))}
                        <ChartTooltip
                          content={<CustomScatterTooltip />}
                          cursor={{ strokeDasharray: '3 3' }}
                          isAnimationActive={false}
                        />
                        <Scatter
                          name="Colaboradores"
                          data={nineBoxData}
                          isAnimationActive={false}
                          shape={<CustomScatterShape highlightedColab={highlightedColab} />}
                          onMouseEnter={(data: any) =>
                            setHighlightedColab(data?.id || data?.payload?.id)
                          }
                          onMouseLeave={() => setHighlightedColab(null)}
                          onClick={(data: any) => {
                            const id = data?.id || data?.payload?.id
                            if (id) toggleColaborador(id)
                          }}
                        >
                          {nineBoxData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Scatter>
                      </ScatterChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </section>

              {/* Radar and New Aggregates Section */}
              <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Radar Chart */}
                <Card className="shadow-sm h-full flex flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-primary" /> Gráfico de Teia (Camadas)
                    </CardTitle>
                    <CardDescription>Comparativo das dimensões por colaborador</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-between">
                    <div className="h-[400px] w-full shrink-0">
                      <ChartContainer config={radarConfig} className="h-full w-full aspect-auto">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={teamData.radarData}>
                          <PolarGrid />
                          <PolarAngleAxis
                            dataKey="subject"
                            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                          />
                          <PolarRadiusAxis angle={30} domain={[0, 10]} />
                          {teamData.members.map((m: any) => {
                            const isHighlighted = highlightedColab === m.id
                            const isFaded = highlightedColab !== null && highlightedColab !== m.id
                            return (
                              <Radar
                                key={m.id}
                                name={m.nome}
                                dataKey={m.id}
                                stroke={m.color}
                                fill={m.color}
                                fillOpacity={isHighlighted ? 0.5 : isFaded ? 0.02 : 0.15}
                                strokeOpacity={isHighlighted ? 1 : isFaded ? 0.1 : 0.8}
                                strokeWidth={2}
                                isAnimationActive={false}
                                style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                                onMouseEnter={() => {
                                  setHighlightedColab(m.id)
                                  setRadarHoveredColab(m.id)
                                }}
                                onMouseLeave={() => {
                                  setHighlightedColab(null)
                                  setRadarHoveredColab(null)
                                }}
                                onClick={() => toggleColaborador(m.id)}
                              />
                            )
                          })}
                        </RadarChart>
                      </ChartContainer>
                    </div>
                    <RadarLegend
                      members={teamData.members}
                      highlightedColab={highlightedColab}
                      setHighlightedColab={(id: string | null) => {
                        setHighlightedColab(id)
                        setRadarHoveredColab(id)
                      }}
                      toggleColaborador={toggleColaborador}
                    />
                  </CardContent>
                </Card>
                {/* New Aggregates */}
                <div className="flex flex-col gap-6 h-full">
                  {/* Média por Dimensões */}
                  <Card className="shadow-sm flex-1 flex flex-col">
                    <CardHeader className="pb-3 shrink-0">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Activity className="h-4 w-4 text-blue-500" />
                        Média Geral por Dimensões
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Média consolidada da equipe por dimensão
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden p-4 pt-0">
                      {teamAggregates.dimMedias.length > 0 ? (
                        <ChartContainer
                          config={{}}
                          className="w-full h-full min-h-[250px] aspect-auto"
                        >
                          <BarChart
                            data={teamAggregates.dimMedias}
                            layout="vertical"
                            margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" domain={[0, 10]} hide />
                            <YAxis
                              dataKey="nome"
                              type="category"
                              width={120}
                              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                              tickFormatter={(value) =>
                                value.length > 18 ? `${value.substring(0, 18)}...` : value
                              }
                              axisLine={false}
                              tickLine={false}
                            />
                            <ChartTooltip
                              cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
                              content={<CustomBarTooltip dataKeyName="nome" />}
                            />
                            <Bar dataKey="media" radius={[0, 4, 4, 0]} barSize={20}>
                              {teamAggregates.dimMedias.map((entry, index) => {
                                const color =
                                  entry.media >= 6
                                    ? '#22c55e'
                                    : entry.media >= 4
                                      ? '#eab308'
                                      : '#ef4444'
                                return <Cell key={`cell-${index}`} fill={color} />
                              })}
                              <LabelList
                                dataKey="media"
                                position="right"
                                formatter={(val: number) => val.toFixed(1)}
                                style={{
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  fill: 'hsl(var(--foreground))',
                                }}
                              />
                            </Bar>
                          </BarChart>
                        </ChartContainer>
                      ) : (
                        <div className="text-sm text-muted-foreground text-center py-10 h-full flex items-center justify-center">
                          Nenhum dado disponível
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Média por Critérios */}
                  <Card className="shadow-sm flex-1 flex flex-col max-h-[400px]">
                    <CardHeader className="pb-3 shrink-0">
                      <CardTitle className="text-base flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-purple-500" />
                        Média Geral por Critérios
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Visão geral de todos os critérios avaliados
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden p-0">
                      <ScrollArea className="h-[320px] w-full px-4 pb-4">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Critério</TableHead>
                              <TableHead className="text-right">Média</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {teamAggregates.critMedias.map((c: any, i: number) => (
                              <TableRow key={i}>
                                <TableCell className="font-medium text-sm">{c.titulo}</TableCell>
                                <TableCell className="text-right">
                                  <span
                                    className="font-bold"
                                    style={{ color: getPrintColor(c.media) }}
                                  >
                                    {c.media.toFixed(1)}
                                  </span>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </section>

              <section className="w-full">
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-primary" /> Médias de Dimensões por
                      Colaborador
                    </CardTitle>
                    <CardDescription>
                      Detalhamento do resultado de cada dimensão para cada colaborador avaliado.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="min-w-[200px] whitespace-nowrap bg-muted/30">
                              Colaborador
                            </TableHead>
                            {teamData.dimensoes.map((dim: string) => (
                              <TableHead
                                key={dim}
                                className="text-center whitespace-nowrap px-4 bg-muted/30"
                              >
                                {dim}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {teamData.members.map((m: any) => (
                            <TableRow
                              key={m.id}
                              className={cn(
                                'cursor-pointer transition-colors hover:bg-muted/50',
                                highlightedColab === m.id ? 'bg-muted' : '',
                              )}
                              onMouseEnter={() => setHighlightedColab(m.id)}
                              onMouseLeave={() => setHighlightedColab(null)}
                              onClick={() => toggleColaborador(m.id)}
                            >
                              <TableCell className="font-medium flex items-center gap-2 whitespace-nowrap">
                                <Avatar className="h-6 w-6 border" style={{ borderColor: m.color }}>
                                  <AvatarFallback
                                    className="text-[9px] font-bold bg-background"
                                    style={{ color: m.color }}
                                  >
                                    {m.nome.substring(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="truncate max-w-[200px]" title={m.nome}>
                                  {m.nome}
                                </span>
                              </TableCell>
                              {teamData.dimensoes.map((dim: string) => {
                                const val = m.dimMedias[dim]
                                return (
                                  <TableCell key={dim} className="text-center whitespace-nowrap">
                                    {val !== undefined ? (
                                      <span
                                        className="font-semibold"
                                        style={{ color: getPrintColor(val) }}
                                      >
                                        {val.toFixed(1)}
                                      </span>
                                    ) : (
                                      <span className="text-muted-foreground">-</span>
                                    )}
                                  </TableCell>
                                )
                              })}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </section>
            </>
          ) : (
            <Card className="flex flex-col items-center justify-center p-8 mt-6 text-center bg-slate-50 dark:bg-slate-900/50 border-dashed">
              <CardTitle className="text-lg mb-2">Sem histórico consolidado</CardTitle>
              <CardDescription>
                Ainda não existem avaliações concluídas para gerar os rankings e matrizes da equipe.
              </CardDescription>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
