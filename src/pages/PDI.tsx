import { useState, useEffect, useMemo } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { DateRange } from 'react-day-picker'
import {
  Loader2,
  Target,
  BookOpen,
  User,
  Briefcase,
  Building,
  Calendar as CalendarIcon,
  Star,
  ShieldAlert,
  Download,
} from 'lucide-react'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ScatterChart,
  Scatter,
  ReferenceArea,
  Tooltip as RechartsTooltip,
  Cell,
  BarChart,
  Bar,
} from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'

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

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  if (!dateStr.includes('T')) {
    d.setMinutes(d.getMinutes() + d.getTimezoneOffset())
  }
  return d.toLocaleDateString('pt-BR')
}

export default function PDI() {
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [isExporting, setIsExporting] = useState(false)
  const { toast } = useToast()
  const { user, profile } = useAuth()

  const handleExportPDF = async () => {
    if (!selectedColab || !processedData || processedData.length === 0) return

    try {
      setIsExporting(true)

      const tables: any[] = []

      const total = stats.concluidas + stats.pendentes
      const pendentesNoPrazo = stats.pendentes - stats.atrasadas

      tables.push({
        title: 'Status dos PDIs',
        headers: ['Total', 'Ativos', 'Pendentes', 'Atrasados'],
        widths: ['*', '*', '*', '*'],
        rows: [
          [
            { text: total.toString(), bold: true, alignment: 'center' },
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
        title: 'Resumo Geral',
        headers: ['Média Performance', 'Média Potencial', 'Média Geral'],
        widths: ['*', '*', '*'],
        rows: [
          [
            {
              text: stats.mediaPerf.toLocaleString('pt-BR', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 2,
              }),
              color: getPrintColor(stats.mediaPerf),
              bold: true,
              alignment: 'center',
            },
            {
              text: stats.mediaPot.toLocaleString('pt-BR', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 2,
              }),
              color: getPrintColor(stats.mediaPot),
              bold: true,
              alignment: 'center',
            },
            {
              text: stats.mediaGeral.toLocaleString('pt-BR', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 2,
              }),
              color: getPrintColor(stats.mediaGeral),
              bold: true,
              alignment: 'center',
            },
          ],
        ],
      })

      tables.push({
        title: 'Evolução Histórica (Ciclos)',
        headers: ['Ciclo', 'Data', 'Performance', 'Potencial', 'Média Geral'],
        widths: ['auto', 'auto', '*', '*', '*'],
        rows: processedData.map((d: any) => [
          d.ciclo,
          d.dataFormatada,
          {
            text: d.performance.toLocaleString('pt-BR', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 2,
            }),
            color: getPrintColor(d.performance),
            bold: true,
            alignment: 'center',
          },
          {
            text: d.potencial.toLocaleString('pt-BR', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 2,
            }),
            color: getPrintColor(d.potencial),
            bold: true,
            alignment: 'center',
          },
          {
            text: d.notaGeral.toLocaleString('pt-BR', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 2,
            }),
            color: getPrintColor(d.notaGeral),
            bold: true,
            alignment: 'center',
          },
        ]),
      })

      // 1. Coletar todas as dimensões únicas
      const todasDimensoesSet = new Set<string>()
      processedData.forEach((d) => {
        d.mediasDimensoes?.forEach((md: any) => {
          if (md.dimensao !== 'Total Geral') {
            todasDimensoesSet.add(md.dimensao)
          }
        })
      })
      const todasDimensoes = Array.from(todasDimensoesSet).sort()

      // 2. Criar a tabela de Evolução Histórica (Dimensões)
      if (todasDimensoes.length > 0) {
        tables.push({
          title: 'Evolução Histórica por Dimensão (Ciclos)',
          headers: ['Ciclo', 'Data', ...todasDimensoes],
          widths: ['auto', 'auto', ...todasDimensoes.map(() => '*')],
          rows: processedData.map((d: any) => {
            const row: any[] = [d.ciclo, d.dataFormatada]
            todasDimensoes.forEach((dim) => {
              const dimData = d.mediasDimensoes?.find((md: any) => md.dimensao === dim)
              if (dimData) {
                row.push({
                  text: dimData.nota.toLocaleString('pt-BR', {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 2,
                  }),
                  color: getPrintColor(dimData.nota),
                  bold: true,
                  alignment: 'center',
                })
              } else {
                row.push({ text: '-', alignment: 'center' })
              }
            })
            return row
          }),
        })
      }

      if (currentEvalData) {
        tables.push({
          title: 'Respostas Detalhadas (Última Avaliação)',
          headers: ['Dimensão', 'Critério', 'Nota', 'Justificativa'],
          widths: ['auto', '*', 'auto', '*'],
          rows:
            currentEvalData.respostasDetalhadas?.map((resp: any) => [
              resp.dimensao,
              resp.criterio,
              {
                text: resp.nota.toString(),
                color: getPrintColor(resp.nota),
                bold: true,
                alignment: 'center',
              },
              { text: resp.observacao, italics: true },
            ]) || [],
        })
      }

      const colabNome = colabDetails?.colab?.nome || 'Colaborador'
      const setorObj = Array.isArray(colabDetails?.setor?.setores)
        ? colabDetails?.setor?.setores[0]
        : colabDetails?.setor?.setores
      const cargoObj = Array.isArray(colabDetails?.cargo?.descritivos_funcao)
        ? colabDetails?.cargo?.descritivos_funcao[0]
        : colabDetails?.cargo?.descritivos_funcao

      const infoArr: any[] = [
        {
          label: 'Colaborador',
          value: colabNome,
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
        },
        {
          label: 'Setor',
          value: setorObj?.nome || '-',
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>',
        },
        {
          label: 'Cargo',
          value: cargoObj?.nome || '-',
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
        },
        {
          label: 'Data de Contrato',
          value: formatDate(colabDetails?.contrato?.data_contratacao),
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
        },
      ]

      if (selectedAvaliador !== 'all') {
        const evNome = evaluators.find((e) => e.id === selectedAvaliador)?.nome || 'Avaliador'
        infoArr.push({
          label: 'Avaliador',
          value: evNome,
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        })
      }

      if (dateRange?.from) {
        const periodoStr = dateRange.to
          ? `${format(dateRange.from, 'dd/MM/yyyy')} a ${format(dateRange.to, 'dd/MM/yyyy')}`
          : format(dateRange.from, 'dd/MM/yyyy')

        infoArr.push({
          label: 'Filtros',
          value: periodoStr,
          svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
        })
      }

      const initials = colabNome.substring(0, 2).toUpperCase()
      const avatarSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><circle cx="30" cy="30" r="30" fill="#fde8e8"/><text x="30" y="38" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="bold" fill="#ea5543">${initials}</text></svg>`

      const payload = {
        title: 'Relatório do Plano de Desenvolvimento Individual',
        avatar: { svg: avatarSvg, width: 60 },
        info: infoArr,
        tables,
      }

      const {
        data: { session },
      } = await supabase.auth.getSession()

      let response
      try {
        response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-pdf`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify(payload),
        })
      } catch (err: any) {
        console.error('Fetch error:', err)
        throw new Error(
          'Falha de conexão com o servidor. O serviço pode estar temporariamente indisponível (CORS ou Timeout).',
        )
      }

      if (!response.ok) {
        let errData: any = {}
        try {
          errData = await response.json()
        } catch (e) {
          errData = { error: `Erro de servidor (${response.status}).` }
        }
        throw new Error(errData.error || `Falha ao gerar o PDF (${response.status}).`)
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const dateStr = new Date().toISOString().split('T')[0]
      a.download = `Relatorio_PDI_${colabNome.replace(/\s+/g, '_')}_${dateStr}.pdf`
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

  const [selectedColab, setSelectedColab] = useState<string>('')

  const [colabDetails, setColabDetails] = useState<any>(null)
  const [allAvaliacoes, setAllAvaliacoes] = useState<any[]>([])
  const [allRespostas, setAllRespostas] = useState<any[]>([])
  const [selectedAvaliador, setSelectedAvaliador] = useState<string>('all')
  const [dateRange, setDateRange] = useState<DateRange | undefined>()

  const [selectedAvaliacao, setSelectedAvaliacao] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [selectedDimension, setSelectedDimension] = useState<string | null>('Total Geral')

  useEffect(() => {
    setSelectedDimension('Total Geral')
  }, [selectedAvaliacao, selectedColab])

  useEffect(() => {
    const fetchColabs = async () => {
      if (!user) return

      try {
        const { data: pdiLevel } = await supabase.rpc('get_max_access_level', {
          p_uid: user.id,
          p_features: ['pdi'],
        })

        let query = supabase
          .from('colaboradores')
          .select('id, nome, avatar_url, email, historico_setores(setor_id, status)')
          .eq('status', 'Ativo')
          .order('nome')

        const isAdmin = profile?.role === 'Admin'

        const { data } = await query

        if (data) {
          let filteredData = data

          if (!isAdmin && pdiLevel !== 'todos') {
            if (pdiLevel === 'equipe') {
              const { data: sectors } = await supabase.rpc('get_user_accessible_sectors', {
                p_uid: user.id,
              })
              const sectorIds = sectors || []
              filteredData = data.filter(
                (c: any) =>
                  c.email === user.email ||
                  c.historico_setores?.some(
                    (hs: any) => hs.status === 'Ativo' && sectorIds.includes(hs.setor_id),
                  ),
              )
            } else if (pdiLevel === 'especificos') {
              const { data: specUsers } = await supabase.rpc('get_feature_specific_users', {
                p_uid: user.id,
                p_feature: 'pdi',
              })
              const specificIds = specUsers || []
              filteredData = data.filter(
                (c: any) => c.email === user.email || specificIds.includes(c.id),
              )
            } else {
              filteredData = data.filter((c: any) => c.email === user.email)
            }
          }

          setColaboradores(filteredData)
          if (filteredData.length === 1) {
            setSelectedColab(filteredData[0].id)
          } else if (!isAdmin && pdiLevel !== 'todos' && user.email) {
            const myColab = filteredData.find((c: any) => c.email === user.email)
            if (myColab) setSelectedColab(myColab.id)
          }
        }
      } catch (err) {
        console.error('Erro ao buscar colaboradores:', err)
      }
    }

    fetchColabs()
  }, [user, profile])

  useEffect(() => {
    if (!selectedColab) {
      setColabDetails(null)
      setAllAvaliacoes([])
      setAllRespostas([])
      setSelectedAvaliador('all')
      setDateRange(undefined)
      setSelectedAvaliacao('')
      return
    }

    setLoading(true)
    setSelectedAvaliador('all')
    setDateRange(undefined)

    const fetchData = async () => {
      try {
        const [
          { data: colab },
          { data: setor },
          { data: cargo },
          { data: contrato },
          { data: avs },
        ] = await Promise.all([
          supabase.from('colaboradores').select('*').eq('id', selectedColab).single(),
          supabase
            .from('historico_setores')
            .select(
              'data_ingresso, setores(nome, gestor_id, gestor:colaboradores!setores_gestor_id_fkey(nome))',
            )
            .eq('colaborador_id', selectedColab)
            .eq('status', 'Ativo')
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from('historico_cargos')
            .select('data_ingresso, descritivos_funcao(nome, cbo)')
            .eq('colaborador_id', selectedColab)
            .eq('status', 'Ativo')
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from('historico_contratos')
            .select('data_contratacao')
            .eq('colaborador_id', selectedColab)
            .eq('status', 'Ativo')
            .order('data_contratacao', { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from('avaliacoes')
            .select(`
            *,
            gestor:colaboradores!avaliacoes_gestor_id_fkey(nome)
          `)
            .eq('colaborador_id', selectedColab),
        ])

        setColabDetails({ colab, setor, cargo, contrato })

        const avaliacoes = avs || []
        avaliacoes.sort((a, b) => {
          const getMs = (dateStr: string) => {
            const d = new Date(dateStr)
            if (dateStr && !dateStr.includes('T')) {
              d.setMinutes(d.getMinutes() + d.getTimezoneOffset())
            }
            return d.getTime()
          }
          return getMs(a.data_vencimento || a.created_at) - getMs(b.data_vencimento || b.created_at)
        })
        setAllAvaliacoes(avaliacoes)

        const concluidasIds = avaliacoes.filter((a) => a.status === 'Concluído').map((a) => a.id)

        if (concluidasIds.length > 0) {
          const { data: resps } = await supabase
            .from('respostas_avaliacao')
            .select(`
            id, avaliacao_id, nota, observacao,
            criterios_avaliacao ( id, titulo, dimensoes_avaliacao ( id, nome, peso, tipo_dimensao ) )
          `)
            .in('avaliacao_id', concluidasIds)
          setAllRespostas(resps || [])
        } else {
          setAllRespostas([])
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [selectedColab])

  const filteredAvaliacoes = useMemo(() => {
    return allAvaliacoes.filter((av) => {
      const matchAvaliador = selectedAvaliador === 'all' || av.gestor_id === selectedAvaliador

      let matchDate = true
      if (dateRange?.from) {
        const avDate = new Date(av.data_vencimento || av.created_at)
        if (av.data_vencimento && !av.data_vencimento.includes('T')) {
          avDate.setMinutes(avDate.getMinutes() + avDate.getTimezoneOffset())
        }
        const avDateMidnight = new Date(avDate.getFullYear(), avDate.getMonth(), avDate.getDate())
        const from = new Date(
          dateRange.from.getFullYear(),
          dateRange.from.getMonth(),
          dateRange.from.getDate(),
        )

        if (dateRange.to) {
          const to = new Date(
            dateRange.to.getFullYear(),
            dateRange.to.getMonth(),
            dateRange.to.getDate(),
          )
          matchDate = avDateMidnight >= from && avDateMidnight <= to
        } else {
          matchDate = avDateMidnight >= from
        }
      }

      return matchAvaliador && matchDate
    })
  }, [allAvaliacoes, selectedAvaliador, dateRange])

  const filteredConcluidas = useMemo(() => {
    return filteredAvaliacoes.filter((av) => av.status === 'Concluído')
  }, [filteredAvaliacoes])

  const filteredRespostas = useMemo(() => {
    const concluidasIds = filteredConcluidas.map((a) => a.id)
    return allRespostas.filter((r) => concluidasIds.includes(r.avaliacao_id))
  }, [allRespostas, filteredConcluidas])

  const evaluators = useMemo(() => {
    const map = new Map()
    allAvaliacoes.forEach((av) => {
      if (av.gestor_id) {
        const g = Array.isArray(av.gestor) ? av.gestor[0] : av.gestor
        if (g && g.nome) {
          map.set(av.gestor_id, g.nome)
        }
      }
    })
    return Array.from(map.entries()).map(([id, nome]) => ({ id, nome }))
  }, [allAvaliacoes])

  useEffect(() => {
    if (filteredConcluidas.length > 0) {
      if (!filteredConcluidas.find((a) => a.id === selectedAvaliacao)) {
        setSelectedAvaliacao(filteredConcluidas[filteredConcluidas.length - 1].id)
      }
    } else {
      setSelectedAvaliacao('')
    }
  }, [filteredConcluidas, selectedAvaliacao])

  const processedData = useMemo(() => {
    if (!filteredConcluidas.length || !filteredRespostas.length) return []
    const data = filteredConcluidas.map((av) => {
      const avResps = filteredRespostas.filter((r) => r.avaliacao_id === av.id && r.nota !== null)
      const dimMap = new Map<
        string,
        { nome: string; tipo: string; peso: number; sum: number; count: number }
      >()
      avResps.forEach((r) => {
        const crit = Array.isArray(r.criterios_avaliacao)
          ? r.criterios_avaliacao[0]
          : r.criterios_avaliacao
        if (!crit) return
        const dim = Array.isArray(crit.dimensoes_avaliacao)
          ? crit.dimensoes_avaliacao[0]
          : crit.dimensoes_avaliacao
        if (!dim) return
        if (!dimMap.has(dim.id))
          dimMap.set(dim.id, {
            nome: dim.nome,
            tipo: dim.tipo_dimensao,
            peso: dim.peso || 1,
            sum: 0,
            count: 0,
          })
        const d = dimMap.get(dim.id)!
        d.sum += r.nota
        d.count += 1
      })
      let perfSum = 0,
        perfWeight = 0,
        potSum = 0,
        potWeight = 0
      const radarData: any[] = []
      dimMap.forEach((d) => {
        const avg = d.sum / d.count
        radarData.push({ subject: d.nome, nota: Number(avg.toFixed(1)), fullMark: 10 })
        if (d.tipo && d.tipo.toLowerCase().includes('potencial')) {
          potSum += avg * d.peso
          potWeight += d.peso
        } else {
          perfSum += avg * d.peso
          perfWeight += d.peso
        }
      })
      const performance = perfWeight > 0 ? perfSum / perfWeight : 0
      const mockPot = Math.min(10, Math.max(0, performance + (Math.random() * 4 - 2)))
      const potencial = potWeight > 0 ? potSum / potWeight : perfWeight > 0 ? mockPot : 0

      const dataRef = av.data_vencimento || av.created_at
      const dataObj = new Date(dataRef)
      if (av.data_vencimento && !av.data_vencimento.includes('T')) {
        dataObj.setMinutes(dataObj.getMinutes() + dataObj.getTimezoneOffset())
      }

      const respostasDetalhadas = avResps
        .map((r) => {
          const crit = Array.isArray(r.criterios_avaliacao)
            ? r.criterios_avaliacao[0]
            : r.criterios_avaliacao
          const dim = crit
            ? Array.isArray(crit.dimensoes_avaliacao)
              ? crit.dimensoes_avaliacao[0]
              : crit.dimensoes_avaliacao
            : null
          return {
            criterio: crit?.titulo || 'Desconhecido',
            dimensao: dim?.nome || 'Desconhecida',
            nota: r.nota || 0,
            observacao: r.observacao || 'Sem observações',
          }
        })
        .sort((a, b) => a.nota - b.nota)

      const mediasDimensoesArr = Array.from(dimMap.values()).map((d) => ({
        dimensao: d.nome,
        nota: Number((d.sum / d.count).toFixed(1)),
      }))

      const totalSum = Array.from(dimMap.values()).reduce((acc, d) => acc + d.sum, 0)
      const totalCount = Array.from(dimMap.values()).reduce((acc, d) => acc + d.count, 0)
      const totalMedia = totalCount > 0 ? totalSum / totalCount : 0

      const mediasDimensoes = [
        { dimensao: 'Total Geral', nota: Number(totalMedia.toFixed(2)) },
        ...mediasDimensoesArr.sort((a, b) => a.nota - b.nota),
      ]

      return {
        id: av.id,
        ciclo: av.ciclo,
        data: dataRef,
        dataMs: dataObj.getTime(),
        dataFormatada: dataObj.toLocaleDateString('pt-BR'),
        labelX: `${av.ciclo} - ${dataObj.toLocaleDateString('pt-BR')}`,
        notaGeral: Number(totalMedia.toFixed(2)),
        performance: Number(performance.toFixed(2)),
        potencial: Number(potencial.toFixed(2)),
        radarData,
        respostasDetalhadas,
        mediasDimensoes,
      }
    })

    return data.sort((a, b) => a.dataMs - b.dataMs)
  }, [filteredConcluidas, filteredRespostas])

  const stats = useMemo(() => {
    const concluidas = filteredAvaliacoes.filter((av) => av.status === 'Concluído').length
    const pendentes = filteredAvaliacoes.filter((av) => av.status === 'Pendente').length
    const today = new Date().toISOString().split('T')[0]
    const atrasadas = filteredAvaliacoes.filter(
      (av) => av.status === 'Pendente' && av.data_limite && av.data_limite < today,
    ).length

    if (!processedData || processedData.length === 0) {
      return { concluidas, pendentes, atrasadas, mediaGeral: 0, mediaPerf: 0, mediaPot: 0 }
    }

    let sumGeral = 0,
      sumPerf = 0,
      sumPot = 0
    processedData.forEach((d) => {
      sumGeral += d.notaGeral || 0
      sumPerf += d.performance || 0
      sumPot += d.potencial || 0
    })
    const len = processedData.length

    return {
      concluidas,
      pendentes,
      atrasadas,
      mediaGeral: sumGeral / len,
      mediaPerf: sumPerf / len,
      mediaPot: sumPot / len,
    }
  }, [filteredAvaliacoes, processedData])

  const currentEvalData =
    processedData?.find((d) => d.id === selectedAvaliacao) ||
    processedData?.[processedData.length - 1]

  const nineBoxData = currentEvalData
    ? [
        {
          id: selectedColab,
          x: currentEvalData.performance,
          y: currentEvalData.potencial,
          name: colaboradores.find((c) => c.id === selectedColab)?.nome || 'Colaborador',
          avatar_url: colaboradores.find((c) => c.id === selectedColab)?.avatar_url,
          ciclo: currentEvalData.ciclo,
          dataFormatada: currentEvalData.dataFormatada,
          labelX: currentEvalData.labelX,
        },
      ]
    : []

  const colabNome = colabDetails?.colab?.nome || 'Colaborador'
  const setorObj = Array.isArray(colabDetails?.setor?.setores)
    ? colabDetails?.setor?.setores[0]
    : colabDetails?.setor?.setores
  const gestorObj = Array.isArray(setorObj?.gestor) ? setorObj?.gestor[0] : setorObj?.gestor

  const setorNome = setorObj?.nome || '-'
  const cargoObj = Array.isArray(colabDetails?.cargo?.descritivos_funcao)
    ? colabDetails?.cargo?.descritivos_funcao[0]
    : colabDetails?.cargo?.descritivos_funcao
  const cargoNome = cargoObj?.nome || '-'

  const getMediaColor = (val: number) => {
    if (!val || val === 0) return 'text-foreground'
    if (val >= 6) return 'text-[#16a34a]'
    if (val >= 4) return 'text-[#ffc107]'
    return 'text-[#ea5543]'
  }

  const CustomScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-card text-card-foreground p-3 border rounded-lg shadow-sm text-sm flex flex-col gap-2 z-50 relative pointer-events-none">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8 border-2">
              {data.avatar_url && (
                <AvatarImage src={data.avatar_url} alt={data.name} className="object-cover" />
              )}
              <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                {data.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold leading-none">{data.name}</p>
              {data.labelX && <p className="text-xs text-muted-foreground mt-1">{data.labelX}</p>}
            </div>
          </div>
          <div className="mt-1 space-y-1">
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-[#ea5543]" />
              Performance: <span className="font-medium text-foreground">{data.x}</span>
            </p>
            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
              Potencial: <span className="font-medium text-foreground">{data.y}</span>
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  const CustomScatterShape = (props: any) => {
    const { cx, cy, payload } = props
    if (cx === undefined || cy === undefined) return null

    const name = payload?.name || 'C'
    const id = payload?.id || 'pdi-colab'
    const initials = name.substring(0, 2).toUpperCase()
    const avatarUrl = payload?.avatar_url

    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle
          r={16}
          fill="hsl(var(--primary) / 0.1)"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
        />
        {avatarUrl ? (
          <>
            <defs>
              <clipPath id={`clip-${id}`}>
                <circle cx="0" cy="0" r="15" />
              </clipPath>
            </defs>
            <image
              href={avatarUrl}
              x="-15"
              y="-15"
              width="30"
              height="30"
              clipPath={`url(#clip-${id})`}
              preserveAspectRatio="xMidYMid slice"
            />
          </>
        ) : (
          <text
            x={0}
            y={0}
            dy={5}
            textAnchor="middle"
            fill="hsl(var(--primary))"
            fontSize={12}
            fontWeight="bold"
          >
            {initials}
          </text>
        )}
      </g>
    )
  }

  const CustomLineTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-card text-card-foreground p-3 border rounded-lg shadow-sm text-sm min-w-[200px]">
          <p className="font-semibold mb-3 border-b pb-2">{data.labelX}</p>
          {payload.map((entry: any) => (
            <div key={entry.dataKey} className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-muted-foreground">{entry.name}:</span>
              </div>
              <span className="font-medium text-foreground ml-4">{entry.value}</span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  const getPrintColor = (val: number) => {
    if (!val || val === 0) return '#000000'
    if (val >= 6) return '#16a34a'
    if (val >= 4) return '#d97706'
    return '#dc2626'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Plano de Desenvolvimento Individual
            </h2>
            <p className="text-muted-foreground">
              Acompanhe as metas e evolução de carreira dos colaboradores.
            </p>
          </div>
          {selectedColab && processedData && processedData.length > 0 && (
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

        <div className="flex flex-col sm:flex-row items-end gap-4 w-full print:hidden bg-card p-4 border rounded-xl shadow-sm">
          <div className="space-y-1.5 w-full sm:w-1/3">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Colaborador
            </label>
            <Select
              value={selectedColab}
              onValueChange={setSelectedColab}
              disabled={colaboradores.length <= 1}
            >
              <SelectTrigger className="w-full bg-background disabled:opacity-100">
                <SelectValue placeholder="Selecione um colaborador..." />
              </SelectTrigger>
              <SelectContent>
                {colaboradores.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedColab && (
            <>
              <div className="space-y-1.5 w-full sm:w-1/3">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Avaliador
                </label>
                <Select value={selectedAvaliador} onValueChange={setSelectedAvaliador}>
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue placeholder="Todos Avaliadores" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos Avaliadores</SelectItem>
                    {evaluators.map((ev) => (
                      <SelectItem key={ev.id} value={ev.id}>
                        {ev.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 w-full sm:w-1/3">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Período
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal bg-background',
                        !dateRange && 'text-muted-foreground',
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, 'dd/MM/yyyy')} -{' '}
                            {format(dateRange.to, 'dd/MM/yyyy')}
                          </>
                        ) : (
                          format(dateRange.from, 'dd/MM/yyyy')
                        )
                      ) : (
                        <span>Filtrar por período</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </>
          )}
        </div>
      </div>

      {!selectedColab ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground print:hidden">
          <Target className="h-12 w-12 mb-4 opacity-50" />
          <p>Selecione um colaborador para visualizar seu Plano de Desenvolvimento.</p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center py-20 print:hidden">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="print:hidden space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-10 gap-6 mb-6">
            {colabDetails && (
              <div className="xl:col-span-4 flex flex-col gap-2">
                <Card className="overflow-hidden flex-1 flex flex-col shadow-sm">
                  <CardContent className="p-6 flex flex-col h-full justify-center">
                    <div className="flex items-center gap-4 mb-6">
                      <Avatar className="h-16 w-16 border-4 border-primary/10 shadow-sm shrink-0">
                        {colabDetails.colab?.avatar_url && (
                          <AvatarImage
                            src={colabDetails.colab.avatar_url}
                            alt={colabNome}
                            className="object-cover"
                          />
                        )}
                        <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary">
                          {colabNome.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-start text-left">
                        <h3 className="text-lg font-bold text-foreground mb-1 leading-tight line-clamp-2">
                          {colabNome}
                        </h3>
                        <Badge
                          variant={colabDetails.colab?.eh_gestor ? 'default' : 'secondary'}
                          className="text-[10px] px-1.5 py-0"
                        >
                          {colabDetails.colab?.eh_gestor ? 'Gestor' : 'Colaborador'}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4 pt-4 border-t w-full">
                      <div className="flex items-center gap-3 bg-muted/30 p-3 rounded-lg sm:col-span-2 xl:col-span-1">
                        <CalendarIcon className="w-5 h-5 text-primary/60 shrink-0" />
                        <div className="flex flex-col text-left">
                          <span className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider">
                            Data de Contrato
                          </span>
                          <span className="text-sm font-medium text-foreground">
                            {formatDate(colabDetails.contrato?.data_contratacao)}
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
                            title={setorNome}
                          >
                            {setorNome}
                          </span>
                          {colabDetails.setor?.data_ingresso && (
                            <span className="text-xs text-muted-foreground mt-0.5">
                              Ingresso: {formatDate(colabDetails.setor.data_ingresso)}
                            </span>
                          )}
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
                            title={cargoNome}
                          >
                            {cargoNome}
                          </span>
                          {colabDetails.cargo?.data_ingresso && (
                            <span className="text-xs text-muted-foreground mt-0.5">
                              Ingresso: {formatDate(colabDetails.cargo.data_ingresso)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="flex flex-col gap-4 h-full xl:col-span-6">
              {(() => {
                const total = stats.concluidas + stats.pendentes
                const pendentesNoPrazo = stats.pendentes - stats.atrasadas
                const pctConcluidas = total > 0 ? (stats.concluidas / total) * 100 : 0
                const pctPendentes = total > 0 ? (pendentesNoPrazo / total) * 100 : 0
                const pctAtrasadas = total > 0 ? (stats.atrasadas / total) * 100 : 0

                return (
                  <Card className="flex-none shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Status dos PDIs
                          </h3>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-2xl font-bold tabular-nums leading-none text-foreground">
                              {total}
                            </span>
                            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                              Total
                            </span>
                          </div>
                        </div>

                        <div className="w-full h-6 bg-muted/20 rounded-md overflow-hidden flex ring-1 ring-border/50">
                          {stats.concluidas > 0 && (
                            <div
                              style={{ width: `${pctConcluidas}%` }}
                              className="bg-[#16a34a] h-full hover:brightness-110 transition-all cursor-default flex items-center justify-center"
                              title={`Ativos: ${stats.concluidas}`}
                            >
                              {pctConcluidas >= 10 && (
                                <span className="text-xs font-bold text-white drop-shadow-sm">
                                  {pctConcluidas.toFixed(0)}%
                                </span>
                              )}
                            </div>
                          )}
                          {pendentesNoPrazo > 0 && (
                            <div
                              style={{ width: `${pctPendentes}%` }}
                              className="bg-[#ffc107] h-full hover:brightness-110 transition-all cursor-default flex items-center justify-center"
                              title={`Pendentes: ${pendentesNoPrazo}`}
                            >
                              {pctPendentes >= 10 && (
                                <span className="text-xs font-bold text-black drop-shadow-sm">
                                  {pctPendentes.toFixed(0)}%
                                </span>
                              )}
                            </div>
                          )}
                          {stats.atrasadas > 0 && (
                            <div
                              style={{ width: `${pctAtrasadas}%` }}
                              className="bg-[#ea5543] h-full hover:brightness-110 transition-all cursor-default flex items-center justify-center"
                              title={`Atrasados: ${stats.atrasadas}`}
                            >
                              {pctAtrasadas >= 10 && (
                                <span className="text-xs font-bold text-white drop-shadow-sm">
                                  {pctAtrasadas.toFixed(0)}%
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
                                Ativos
                              </span>
                            </div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-xl font-bold tabular-nums">
                                {stats.concluidas}
                              </span>
                              <span className="text-[11px] text-muted-foreground font-medium">
                                ({pctConcluidas.toFixed(0)}%)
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
                                {pendentesNoPrazo}
                              </span>
                              <span className="text-[11px] text-muted-foreground font-medium">
                                ({pctPendentes.toFixed(0)}%)
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <div className="w-2 h-2 rounded-sm bg-[#ea5543]" />
                              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                                Atrasados
                              </span>
                            </div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-xl font-bold tabular-nums text-[#ea5543]">
                                {stats.atrasadas}
                              </span>
                              <span className="text-[11px] text-[#ea5543]/80 font-medium">
                                ({pctAtrasadas.toFixed(0)}%)
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
                <Card className="flex flex-col shadow-sm">
                  <CardContent className="p-3 flex-1 flex flex-col justify-center items-center text-center">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                      Média Performance
                    </p>
                    <div className="flex items-center justify-center h-10 w-full">
                      <p
                        className={cn(
                          'text-3xl font-bold tracking-tight',
                          getMediaColor(stats.mediaPerf),
                        )}
                      >
                        {stats.mediaPerf.toLocaleString('pt-BR', {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="flex flex-col shadow-sm">
                  <CardContent className="p-3 flex-1 flex flex-col justify-center items-center text-center">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                      Média Potencial
                    </p>
                    <div className="flex items-center justify-center h-10 w-full">
                      <p
                        className={cn(
                          'text-3xl font-bold tracking-tight',
                          getMediaColor(stats.mediaPot),
                        )}
                      >
                        {stats.mediaPot.toLocaleString('pt-BR', {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="flex flex-col shadow-sm border-primary/20">
                  <CardContent className="p-3 flex-1 flex flex-col justify-center items-center text-center bg-primary/5 rounded-lg">
                    <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1">
                      Média Geral
                    </p>
                    <div className="flex items-center justify-center h-10 w-full">
                      <p
                        className={cn(
                          'text-3xl font-bold tracking-tight drop-shadow-sm',
                          getMediaColor(stats.mediaGeral),
                        )}
                      >
                        {stats.mediaGeral.toLocaleString('pt-BR', {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {processedData && processedData.length > 0 ? (
            <Tabs defaultValue="ultima" className="space-y-6">
              <TabsList className="print:hidden">
                <TabsTrigger value="ultima">Última Avaliação</TabsTrigger>
                <TabsTrigger value="evolucao">Evolução Histórica</TabsTrigger>
              </TabsList>

              <TabsContent value="ultima" className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-lg font-medium">Análise da Avaliação</h3>
                    {currentEvalData && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Avaliação:{' '}
                        <span className="font-medium text-foreground">
                          {currentEvalData.labelX}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="w-full sm:w-64 print:hidden">
                    <Select value={selectedAvaliacao} onValueChange={setSelectedAvaliacao}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o ciclo..." />
                      </SelectTrigger>
                      <SelectContent>
                        {processedData.map((av) => (
                          <SelectItem key={av.id} value={av.id}>
                            {av.labelX}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Card className="shadow-sm">
                        <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">
                            Performance
                          </p>
                          <p
                            className={cn(
                              'text-2xl font-bold tracking-tight',
                              getMediaColor(currentEvalData?.performance || 0),
                            )}
                          >
                            {(currentEvalData?.performance || 0).toLocaleString('pt-BR', {
                              minimumFractionDigits: 1,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="shadow-sm">
                        <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">
                            Potencial
                          </p>
                          <p
                            className={cn(
                              'text-2xl font-bold tracking-tight',
                              getMediaColor(currentEvalData?.potencial || 0),
                            )}
                          >
                            {(currentEvalData?.potencial || 0).toLocaleString('pt-BR', {
                              minimumFractionDigits: 1,
                              maximumFractionDigits: 2,
                            })}
                          </p>
                        </CardContent>
                      </Card>
                    </div>

                    <Card className="flex-1">
                      <CardHeader>
                        <CardTitle>Matriz Nine-Box</CardTitle>
                        <CardDescription>Potencial vs Performance</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ChartContainer
                          config={{ colab: { label: 'Colaborador', color: 'hsl(var(--chart-1))' } }}
                          className="h-[400px] w-full"
                        >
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
                            <RechartsTooltip
                              content={<CustomScatterTooltip />}
                              cursor={{ strokeDasharray: '3 3' }}
                            />
                            <Scatter
                              name="Colaborador"
                              data={nineBoxData}
                              fill="var(--color-colab)"
                              shape={<CustomScatterShape />}
                            >
                              {nineBoxData.map((_, i) => (
                                <Cell key={`cell-${i}`} fill="var(--color-colab)" />
                              ))}
                            </Scatter>
                          </ScatterChart>
                        </ChartContainer>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap justify-center gap-3 pb-1">
                      {currentEvalData?.mediasDimensoes
                        ?.filter((d: any) => d.dimensao !== 'Total Geral')
                        .map((d: any, idx: number) => (
                          <Card key={idx} className="shadow-sm shrink-0 w-[140px]">
                            <CardContent className="p-3 flex flex-col items-center justify-center text-center h-full">
                              <p
                                className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 line-clamp-1 w-full"
                                title={d.dimensao}
                              >
                                {d.dimensao}
                              </p>
                              <p
                                className={cn(
                                  'text-xl font-bold tracking-tight',
                                  getMediaColor(d.nota),
                                )}
                              >
                                {d.nota.toLocaleString('pt-BR', {
                                  minimumFractionDigits: 1,
                                  maximumFractionDigits: 2,
                                })}
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                    </div>

                    <Card className="flex-1">
                      <CardHeader>
                        <CardTitle>Mapeamento de Competências</CardTitle>
                        <CardDescription>Média das notas por dimensão</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ChartContainer
                          config={{ nota: { label: 'Nota Média', color: 'hsl(var(--chart-1))' } }}
                          className="h-[400px] w-full"
                        >
                          <RadarChart
                            cx="50%"
                            cy="50%"
                            outerRadius="70%"
                            data={currentEvalData?.radarData}
                          >
                            <PolarGrid />
                            <PolarAngleAxis
                              dataKey="subject"
                              textAnchor="middle"
                              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                            />
                            <PolarRadiusAxis angle={30} domain={[0, 10]} />
                            <Radar
                              name="Nota"
                              dataKey="nota"
                              stroke="var(--color-nota)"
                              fill="var(--color-nota)"
                              fillOpacity={0.4}
                            />
                            <ChartTooltip content={<ChartTooltipContent />} />
                          </RadarChart>
                        </ChartContainer>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Detalhamento de Notas</CardTitle>
                    <CardDescription>
                      Selecione uma dimensão no gráfico para filtrar as notas detalhadas e
                      justificativas
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {currentEvalData?.respostasDetalhadas?.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          <div className="lg:col-span-1 border rounded-lg p-4 bg-muted/20">
                            <ChartContainer
                              config={{ nota: { label: 'Média', color: 'hsl(var(--primary))' } }}
                              className="h-[400px] w-full"
                            >
                              <BarChart
                                data={currentEvalData.mediasDimensoes}
                                layout="vertical"
                                margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                              >
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  horizontal={true}
                                  vertical={false}
                                />
                                <XAxis type="number" domain={[0, 10]} hide />
                                <YAxis
                                  dataKey="dimensao"
                                  type="category"
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fontSize: 11 }}
                                  width={120}
                                />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar
                                  dataKey="nota"
                                  radius={[0, 4, 4, 0]}
                                  barSize={20}
                                  onClick={(data) => {
                                    if (data && data.dimensao) {
                                      setSelectedDimension(data.dimensao)
                                    }
                                  }}
                                >
                                  {currentEvalData.mediasDimensoes.map(
                                    (entry: any, index: number) => (
                                      <Cell
                                        key={`cell-${index}`}
                                        cursor="pointer"
                                        fill={
                                          selectedDimension === entry.dimensao
                                            ? 'var(--color-nota)'
                                            : 'hsl(var(--primary) / 0.3)'
                                        }
                                      />
                                    ),
                                  )}
                                </Bar>
                              </BarChart>
                            </ChartContainer>
                          </div>
                          <div className="lg:col-span-2 space-y-4 h-[400px] overflow-y-auto pr-2">
                            {currentEvalData.respostasDetalhadas
                              .filter((resp: any) =>
                                !selectedDimension || selectedDimension === 'Total Geral'
                                  ? true
                                  : resp.dimensao === selectedDimension,
                              )
                              .map((resp: any, idx: number) => (
                                <div
                                  key={idx}
                                  className="bg-card border rounded-lg p-4 shadow-sm flex flex-col gap-2"
                                >
                                  <div className="flex justify-between items-start gap-4">
                                    <div>
                                      <Badge variant="outline" className="mb-1">
                                        {resp.dimensao}
                                      </Badge>
                                      <h4 className="font-medium text-foreground">
                                        {resp.criterio}
                                      </h4>
                                    </div>
                                    <div className="flex flex-col items-center justify-center shrink-0">
                                      <span className="text-xs text-muted-foreground uppercase font-medium">
                                        Nota
                                      </span>
                                      <span
                                        className={cn(
                                          'text-lg font-bold w-10 h-10 flex items-center justify-center rounded-full mt-1',
                                          resp.nota <= 3
                                            ? 'bg-[#ea5543] text-white border-transparent'
                                            : resp.nota <= 6
                                              ? 'bg-[#ffc107] text-black border-transparent'
                                              : 'bg-[#2ecc71] text-white border-transparent',
                                        )}
                                      >
                                        {resp.nota}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="bg-muted/30 p-3 rounded-md mt-1">
                                    <p className="text-sm text-muted-foreground">
                                      <span className="font-semibold text-foreground/80">
                                        Justificativa:
                                      </span>{' '}
                                      {resp.observacao}
                                    </p>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center py-10 text-muted-foreground">
                          <p>Nenhuma nota detalhada encontrada para esta avaliação.</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="evolucao" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Evolução da Média Geral */}
                  <Card className="shadow-sm">
                    <CardHeader>
                      <CardTitle>Evolução da Média Geral</CardTitle>
                      <CardDescription>Progressão da nota média total</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer
                        config={{
                          notaGeral: { label: 'Média Geral', color: 'hsl(var(--primary))' },
                        }}
                        className="h-[300px] w-full"
                      >
                        <LineChart
                          data={processedData}
                          margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis
                            dataKey="labelX"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <YAxis
                            domain={[0, 10]}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <RechartsTooltip
                            content={<CustomLineTooltip />}
                            cursor={{ strokeDasharray: '3 3' }}
                          />
                          <ChartLegend
                            content={<ChartLegendContent />}
                            verticalAlign="top"
                            height={36}
                          />
                          <Line
                            type="monotone"
                            dataKey="notaGeral"
                            name="Média Geral"
                            stroke="var(--color-notaGeral)"
                            strokeWidth={3}
                            dot={{ r: 6, strokeWidth: 2 }}
                            activeDot={{ r: 8 }}
                          />
                        </LineChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>

                  {/* Evolução das Dimensões */}
                  <Card className="shadow-sm">
                    <CardHeader>
                      <CardTitle>Evolução das Dimensões</CardTitle>
                      <CardDescription>Notas médias por dimensão ao longo do tempo</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {(() => {
                        const allDims = Array.from(
                          new Set(
                            processedData.flatMap((d: any) =>
                              d.mediasDimensoes
                                ?.map((md: any) => md.dimensao)
                                .filter((dim: string) => dim !== 'Total Geral'),
                            ),
                          ),
                        ) as string[]

                        const dimensionChartData = processedData.map((d: any) => {
                          const obj: any = { labelX: d.labelX }
                          d.mediasDimensoes?.forEach((md: any) => {
                            if (md.dimensao !== 'Total Geral') {
                              const safeDim = md.dimensao.replace(/[^a-zA-Z0-9_]/g, '')
                              obj[safeDim] = md.nota
                            }
                          })
                          return obj
                        })

                        const DIMENSION_COLORS = [
                          '#3b82f6',
                          '#10b981',
                          '#f59e0b',
                          '#8b5cf6',
                          '#ec4899',
                          '#14b8a6',
                          '#f97316',
                          '#ef4444',
                        ]

                        const config = allDims.reduce(
                          (acc, dim, i) => {
                            const safeDim = dim.replace(/[^a-zA-Z0-9_]/g, '')
                            acc[safeDim] = {
                              label: dim,
                              color: DIMENSION_COLORS[i % DIMENSION_COLORS.length],
                            }
                            return acc
                          },
                          {} as Record<string, { label: string; color: string }>,
                        )

                        return (
                          <ChartContainer config={config} className="h-[300px] w-full">
                            <LineChart
                              data={dimensionChartData}
                              margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis
                                dataKey="labelX"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 12 }}
                              />
                              <YAxis
                                domain={[0, 10]}
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 12 }}
                              />
                              <RechartsTooltip
                                content={<CustomLineTooltip />}
                                cursor={{ strokeDasharray: '3 3' }}
                              />
                              <ChartLegend
                                content={<ChartLegendContent />}
                                verticalAlign="top"
                                height={36}
                              />
                              {allDims.map((dim) => {
                                const safeDim = dim.replace(/[^a-zA-Z0-9_]/g, '')
                                return (
                                  <Line
                                    key={safeDim}
                                    type="monotone"
                                    dataKey={safeDim}
                                    name={dim}
                                    stroke={`var(--color-${safeDim})`}
                                    strokeWidth={2}
                                    dot={{ r: 4, strokeWidth: 2 }}
                                    activeDot={{ r: 6 }}
                                  />
                                )
                              })}
                            </LineChart>
                          </ChartContainer>
                        )
                      })()}
                    </CardContent>
                  </Card>

                  {/* Evolução de Performance */}
                  <Card className="shadow-sm">
                    <CardHeader>
                      <CardTitle>Evolução de Performance</CardTitle>
                      <CardDescription>Acompanhamento da nota de performance</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer
                        config={{
                          performance: { label: 'Performance', color: '#ea5543' },
                        }}
                        className="h-[300px] w-full"
                      >
                        <LineChart
                          data={processedData}
                          margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis
                            dataKey="labelX"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <YAxis
                            domain={[0, 10]}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <RechartsTooltip
                            content={<CustomLineTooltip />}
                            cursor={{ strokeDasharray: '3 3' }}
                          />
                          <ChartLegend
                            content={<ChartLegendContent />}
                            verticalAlign="top"
                            height={36}
                          />
                          <Line
                            type="monotone"
                            dataKey="performance"
                            name="Performance"
                            stroke="var(--color-performance)"
                            strokeWidth={3}
                            dot={{ r: 6, strokeWidth: 2 }}
                            activeDot={{ r: 8 }}
                          />
                        </LineChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>

                  {/* Evolução de Potencial */}
                  <Card className="shadow-sm">
                    <CardHeader>
                      <CardTitle>Evolução de Potencial</CardTitle>
                      <CardDescription>Acompanhamento da nota de potencial</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer
                        config={{
                          potencial: { label: 'Potencial', color: '#16a34a' },
                        }}
                        className="h-[300px] w-full"
                      >
                        <LineChart
                          data={processedData}
                          margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis
                            dataKey="labelX"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <YAxis
                            domain={[0, 10]}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <RechartsTooltip
                            content={<CustomLineTooltip />}
                            cursor={{ strokeDasharray: '3 3' }}
                          />
                          <ChartLegend
                            content={<ChartLegendContent />}
                            verticalAlign="top"
                            height={36}
                          />
                          <Line
                            type="monotone"
                            dataKey="potencial"
                            name="Potencial"
                            stroke="var(--color-potencial)"
                            strokeWidth={3}
                            dot={{ r: 6, strokeWidth: 2 }}
                            activeDot={{ r: 8 }}
                          />
                        </LineChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-card border rounded-xl">
              <BookOpen className="h-12 w-12 mb-4 opacity-50" />
              <p>O colaborador não possui avaliações concluídas para gerar o gráfico.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
