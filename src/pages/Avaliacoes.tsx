import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  BellRing,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  Maximize2,
  Minimize2,
  Plus,
  Clock,
  Circle,
  Repeat,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { AvaliacoesResumo } from '@/components/AvaliacoesResumo'

export default function Avaliacoes() {
  const { toast } = useToast()
  const { profile } = useAuth()
  const [avaliacoes, setAvaliacoes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [dimensoes, setDimensoes] = useState<any[]>([])
  const [criterios, setCriterios] = useState<any[]>([])
  const [notificacoes, setNotificacoes] = useState<any[]>([])
  const [setores, setSetores] = useState<any[]>([])

  const [colabSectorMap, setColabSectorMap] = useState<Record<string, string>>({})
  const [activeManagersMap, setActiveManagersMap] = useState<
    Record<string, { id: string; nome: string }>
  >({})

  const [myColabId, setMyColabId] = useState<string | null>(null)
  const [filters, setFilters] = useState({
    colaborador: 'all',
    gestor: 'all',
    ciclo: 'all',
    status: 'Pendente',
  })
  const [selectedAvaliacao, setSelectedAvaliacao] = useState<any>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingEvaluation, setEditingEvaluation] = useState<any>(null)
  const [notas, setNotas] = useState<Record<string, { nota: number; observacao: string }>>({})
  const [isReadOnly, setIsReadOnly] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [activeTab, setActiveTab] = useState('performance')

  const [historicoAvaliacoes, setHistoricoAvaliacoes] = useState<any[]>([])

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newEvaluation, setNewEvaluation] = useState({
    colaboradorId: '',
    gestorId: '',
    dataLimite: '',
    status: 'Pendente',
    descricao: '',
  })

  useEffect(() => {
    if (profile) {
      fetchData()
    }
  }, [profile])

  const fetchNotificacoes = async (colabId: string) => {
    try {
      const { data } = await supabase
        .from('notificacoes')
        .select('*')
        .eq('colaborador_id', colabId)
        .eq('lida', false)
        .order('created_at', { ascending: false })

      if (data) setNotificacoes(data)
    } catch (error) {
      console.error('Error fetching notifications:', error)
    }
  }

  const fetchData = async () => {
    if (!profile) return
    setLoading(true)
    try {
      const { data: setoresData } = await supabase
        .from('setores')
        .select('id, nome, setor_pai_id, gestor_id')

      if (setoresData) setSetores(setoresData)

      const { data: myColab } = await supabase
        .from('colaboradores')
        .select('id')
        .eq('email', profile.email)
        .maybeSingle()

      const currentColabId = myColab?.id || null
      setMyColabId(currentColabId)

      if (currentColabId) {
        fetchNotificacoes(currentColabId)
      }

      const { data: histSetores } = await supabase
        .from('historico_setores')
        .select('colaborador_id, setor_id, data_ingresso')

      const localColabSectorMap: Record<string, string> = {}
      if (histSetores) {
        const grouped: Record<string, any[]> = {}
        histSetores.forEach((h) => {
          if (!grouped[h.colaborador_id]) grouped[h.colaborador_id] = []
          grouped[h.colaborador_id].push(h)
        })

        for (const cId in grouped) {
          const sorted = grouped[cId].sort(
            (a, b) => new Date(b.data_ingresso).getTime() - new Date(a.data_ingresso).getTime(),
          )
          localColabSectorMap[cId] = sorted[0].setor_id
        }
        setColabSectorMap(localColabSectorMap)
      }

      const { data: cols } = await supabase
        .from('colaboradores')
        .select(`
          id, 
          nome, 
          eh_gestor, 
          status,
          historico_contratos ( data_desligamento, data_contratacao ),
          historico_setores ( setor_id, data_ingresso ),
          historico_cargos ( descritivo_funcao_id, data_ingresso )
        `)
        .order('nome')

      if (cols) {
        setColaboradores(cols)

        const managersMap: Record<string, { id: string; nome: string }> = {}
        const activeManagers = cols.filter((c) => c.eh_gestor && c.status === 'Ativo')

        activeManagers.forEach((m) => {
          const sortedContracts = (m.historico_contratos || []).sort(
            (a: any, b: any) =>
              new Date(b.data_contratacao).getTime() - new Date(a.data_contratacao).getTime(),
          )
          const isTerminated = sortedContracts.length > 0 && !!sortedContracts[0].data_desligamento

          if (!isTerminated) {
            const sortedSectors = (m.historico_setores || []).sort(
              (a: any, b: any) =>
                new Date(b.data_ingresso).getTime() - new Date(a.data_ingresso).getTime(),
            )
            const latestSectorId = sortedSectors[0]?.setor_id || localColabSectorMap[m.id]

            if (latestSectorId && !managersMap[latestSectorId]) {
              managersMap[latestSectorId] = { id: m.id, nome: m.nome }
            }
          }
        })
        setActiveManagersMap(managersMap)
      }

      let avQuery = supabase
        .from('avaliacoes')
        .select(`
          *,
          colaborador:colaborador_id(id, nome),
          gestor:gestor_id(id, nome)
        `)
        .order('created_at', { ascending: false })

      if (profile.role !== 'Admin' && profile.role !== 'RH') {
        if (currentColabId) {
          const mySectors =
            setoresData?.filter((s) => s.gestor_id === currentColabId).map((s) => s.id) || []
          const managedIds =
            cols?.filter((c) => mySectors.includes(localColabSectorMap[c.id])).map((c) => c.id) ||
            []
          if (managedIds.length > 0) {
            const managedIdsStr = managedIds.join(',')
            avQuery = avQuery.or(
              `colaborador_id.eq.${currentColabId},gestor_id.eq.${currentColabId},colaborador_id.in.(${managedIdsStr})`,
            )
          } else {
            avQuery = avQuery.or(
              `colaborador_id.eq.${currentColabId},gestor_id.eq.${currentColabId}`,
            )
          }
        } else {
          avQuery = avQuery.eq('id', '00000000-0000-0000-0000-000000000000')
        }
      }

      const { data: avs, error: avError } = await avQuery
      if (avError) console.error('Error fetching avaliacoes:', avError)
      if (avs) setAvaliacoes(avs)

      const { data: dims } = await supabase.from('dimensoes_avaliacao').select('*').order('nome')
      if (dims) setDimensoes(dims)

      const { data: crits } = await supabase.from('criterios_avaliacao').select('*')
      if (crits) setCriterios(crits)
    } catch (error) {
      toast({ title: 'Erro ao carregar dados', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const getEvaluatedManager = (av: any) => {
    if (!av) return null
    const colabId = av.colaborador_id
    const sectorId = colabSectorMap[colabId]

    let computedManager = null
    if (sectorId && activeManagersMap[sectorId]) {
      computedManager = activeManagersMap[sectorId]
    }

    if (av.status === 'Concluído' && av.gestor_id) {
      const nome = av.gestor?.nome || colaboradores.find((c) => c.id === av.gestor_id)?.nome
      return { id: av.gestor_id, nome }
    }

    if (computedManager) return computedManager

    if (av.gestor_id) {
      const nome = av.gestor?.nome || colaboradores.find((c) => c.id === av.gestor_id)?.nome
      return { id: av.gestor_id, nome }
    }

    return null
  }

  const getGestorForCreation = (colabId: string) => {
    if (!colabId) return null

    const colab = colaboradores.find((c) => c.id === colabId)
    if (!colab) return null

    const sectorId = colabSectorMap[colabId]
    if (!sectorId) return null

    if (colab.eh_gestor) {
      const sector = setores.find((s) => s.id === sectorId)
      if (sector && sector.setor_pai_id) {
        return activeManagersMap[sector.setor_pai_id] || null
      }
      return null
    } else {
      return activeManagersMap[sectorId] || null
    }
  }

  const handleColaboradorChange = (v: string) => {
    const gestor = getGestorForCreation(v)
    setNewEvaluation((prev) => ({
      ...prev,
      colaboradorId: v,
      gestorId: gestor ? gestor.id : prev.gestorId,
    }))
  }

  const getActiveCargoId = (colabId: string) => {
    const colab = colaboradores.find((c) => c.id === colabId)
    if (!colab) return null
    const sortedCargos = (colab.historico_cargos || []).sort(
      (a: any, b: any) => new Date(b.data_ingresso).getTime() - new Date(a.data_ingresso).getTime(),
    )
    return sortedCargos[0]?.descritivo_funcao_id
  }

  const getCurrentCriterios = (colabId?: string) => {
    if (!colabId) return []
    const cargoId = getActiveCargoId(colabId)
    return criterios.filter((c) => c.descritivo_funcao_id === cargoId)
  }

  const currentCriterios = selectedAvaliacao
    ? getCurrentCriterios(selectedAvaliacao.colaborador_id)
    : []

  const requiredCriteria = currentCriterios.filter((c) =>
    dimensoes.some((d) => d.id === c.dimensao_id),
  )

  const performanceCriterios = requiredCriteria.filter((c) =>
    dimensoes.some(
      (d) =>
        d.id === c.dimensao_id &&
        (d.tipo_dimensao || 'Performance').toLowerCase() === 'performance',
    ),
  )

  const potencialCriterios = requiredCriteria.filter((c) =>
    dimensoes.some(
      (d) =>
        d.id === c.dimensao_id && (d.tipo_dimensao || 'Performance').toLowerCase() === 'potencial',
    ),
  )

  const getProgressData = (crits: any[]) => {
    const total = crits.length
    const filled = crits.filter((c) => (notas[c.id]?.nota || 0) > 0).length
    const pct = total > 0 ? Math.round((filled / total) * 100) : 0
    return { total, filled, pct }
  }

  const getProgressColor = (pct: number) => {
    if (pct <= 33) return 'bg-[#ea5543]'
    if (pct <= 66) return 'bg-[#ffc107]'
    return 'bg-[#2ecc71]'
  }

  const markNotificationAsRead = async (id: string) => {
    try {
      await supabase.from('notificacoes').update({ lida: true }).eq('id', id)
      setNotificacoes((prev) => prev.filter((n) => n.id !== id))
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  const openEvaluation = async (avaliacao: any) => {
    const actualGestor = getEvaluatedManager(avaliacao)
    const actualGestorId = actualGestor?.id

    const canEdit =
      profile?.role === 'Admin' || profile?.role === 'RH' || actualGestorId === myColabId

    setIsReadOnly(!canEdit || avaliacao.status === 'Concluído')
    setSelectedAvaliacao(avaliacao)
    setIsFullscreen(false)
    setNotas({})
    setActiveTab(avaliacao.status === 'Concluído' ? 'resultados' : 'performance')

    const { data: existingNotas } = await supabase
      .from('respostas_avaliacao')
      .select('*')
      .eq('avaliacao_id', avaliacao.id)

    if (existingNotas) {
      const notasMap: Record<string, { nota: number; observacao: string }> = {}
      existingNotas.forEach((n: any) => {
        notasMap[n.criterio_id] = { nota: n.nota || 0, observacao: n.observacao || '' }
      })
      setNotas(notasMap)
    }

    const { data: hist } = await supabase
      .from('avaliacoes' as any)
      .select('*, notas:respostas_avaliacao(*)')
      .eq('colaborador_id', avaliacao.colaborador_id)
      .eq('status', 'Concluído')
      .order('data_limite', { ascending: true })

    if (hist) setHistoricoAvaliacoes(hist)
  }

  const handleSaveDraft = async () => {
    if (!selectedAvaliacao || isReadOnly) return

    try {
      const upsertPromises = requiredCriteria.map(async (c) => {
        const entry = notas[c.id]
        if (!entry) return Promise.resolve()
        return supabase.from('respostas_avaliacao').upsert(
          {
            avaliacao_id: selectedAvaliacao.id,
            criterio_id: c.id,
            nota: entry.nota || null,
            observacao: entry.observacao,
          },
          { onConflict: 'avaliacao_id, criterio_id' },
        )
      })

      await Promise.all(upsertPromises)

      const actualGestor = getEvaluatedManager(selectedAvaliacao)
      const actualGestorId = actualGestor?.id || null

      const newStatus =
        selectedAvaliacao.status === 'Pendente' ? 'Em Andamento' : selectedAvaliacao.status

      await supabase
        .from('avaliacoes')
        .update({
          status: newStatus,
          gestor_id: actualGestorId,
          data_ultima_edicao: new Date().toISOString(),
        })
        .eq('id', selectedAvaliacao.id)

      toast({
        description: 'Avaliação salva com sucesso. Você pode continuar depois.',
        className: 'bg-[#ea5543] text-white border-none font-medium',
      })

      fetchData()

      setSelectedAvaliacao({
        ...selectedAvaliacao,
        status: newStatus,
        data_ultima_edicao: new Date().toISOString(),
      })
    } catch (error) {
      toast({ title: 'Erro ao salvar avaliação', variant: 'destructive' })
    }
  }

  const handleSaveEvaluation = async () => {
    if (!selectedAvaliacao || isReadOnly) return

    const missingCriteria = requiredCriteria.filter((c) => {
      const nota = notas[c.id]?.nota
      return nota === undefined || nota === 0 || nota < 1 || nota > 10
    })

    if (missingCriteria.length > 0) {
      toast({
        description: 'Todos os critérios devem ser preenchidos para concluir a avaliação',
        className: 'bg-[#ea5543] text-white border-none font-medium',
      })
      return
    }

    try {
      const upsertPromises = requiredCriteria.map(async (c) => {
        const entry = notas[c.id]
        return supabase.from('respostas_avaliacao').upsert(
          {
            avaliacao_id: selectedAvaliacao.id,
            criterio_id: c.id,
            nota: entry.nota,
            observacao: entry.observacao,
          },
          { onConflict: 'avaliacao_id, criterio_id' },
        )
      })

      await Promise.all(upsertPromises)

      const actualGestor = getEvaluatedManager(selectedAvaliacao)
      const actualGestorId = actualGestor?.id || null

      await supabase
        .from('avaliacoes')
        .update({
          status: 'Concluído',
          gestor_id: actualGestorId,
          data_ultima_edicao: new Date().toISOString(),
        })
        .eq('id', selectedAvaliacao.id)

      toast({
        title: 'Avaliação concluída com sucesso!',
        description: 'Avaliação calculada e finalizada.',
        className: 'bg-[#2ecc71] text-white border-none',
      })

      fetchData()

      const updatedAv = {
        ...selectedAvaliacao,
        status: 'Concluído',
        gestor_id: actualGestorId,
        data_ultima_edicao: new Date().toISOString(),
      }
      setSelectedAvaliacao(updatedAv)
      setIsReadOnly(true)
      setActiveTab('resultados')

      const { data: hist } = await supabase
        .from('avaliacoes' as any)
        .select('*, notas:respostas_avaliacao(*)')
        .eq('colaborador_id', updatedAv.colaborador_id)
        .eq('status', 'Concluído')
        .order('data_limite', { ascending: true })

      if (hist) setHistoricoAvaliacoes(hist)
    } catch (error) {
      toast({ title: 'Erro ao concluir', variant: 'destructive' })
    }
  }

  const handleCreateEvaluation = async () => {
    if (!newEvaluation.colaboradorId || !newEvaluation.gestorId || !newEvaluation.dataLimite) {
      toast({ title: 'Preencha os campos obrigatórios', variant: 'destructive' })
      return
    }

    try {
      const { error } = await supabase.from('avaliacoes').insert({
        colaborador_id: newEvaluation.colaboradorId,
        gestor_id: newEvaluation.gestorId,
        ciclo: 'Avaliação Manual',
        tipo_ciclo: null,
        data_limite: newEvaluation.dataLimite,
        status: newEvaluation.status,
        descricao: newEvaluation.descricao || null,
        created_at: new Date().toISOString(),
      } as any)

      if (error) throw error

      toast({
        title: 'Avaliação criada com sucesso!',
        className: 'bg-[#2ecc71] text-white border-none',
      })

      setIsCreateModalOpen(false)
      setNewEvaluation({
        colaboradorId: '',
        gestorId: '',
        dataLimite: '',
        status: 'Pendente',
        descricao: '',
      })
      fetchData()
    } catch (error) {
      toast({ title: 'Erro ao criar avaliação', variant: 'destructive' })
    }
  }

  const handleUnauthorizedEdit = (e?: React.MouseEvent) => {
    if (e) e.preventDefault()
    if (isReadOnly) {
      toast({
        description: 'Você não tem permissão para editar esta avaliação ou ela já foi concluída.',
        className: 'bg-[#ea5543] text-white border-none',
      })
    }
  }

  const updateNota = (criterioId: string, nota: number) => {
    if (isReadOnly) return
    setNotas((prev) => ({
      ...prev,
      [criterioId]: { ...prev[criterioId], nota, observacao: prev[criterioId]?.observacao || '' },
    }))
  }

  const updateObs = (criterioId: string, observacao: string) => {
    if (isReadOnly) return
    setNotas((prev) => ({
      ...prev,
      [criterioId]: { ...prev[criterioId], nota: prev[criterioId]?.nota || 0, observacao },
    }))
  }

  const getBubbleColor = (val: number | undefined) => {
    if (!val) return 'bg-gray-100 text-gray-400 border-gray-200'
    if (val <= 3) return 'bg-[#ea5543] text-white border-[#ea5543]'
    if (val <= 6) return 'bg-[#ffc107] text-white border-[#ffc107]'
    return 'bg-[#2ecc71] text-white border-[#2ecc71]'
  }

  const getScoreTextColor = (val: number) => {
    if (val === 0) return 'text-slate-400'
    if (val <= 3) return 'text-[#ea5543]'
    if (val <= 6) return 'text-[#ffc107]'
    return 'text-[#2ecc71]'
  }

  const getDimensionScore = (dimId: string, customCriterios: any[]) => {
    const crits = customCriterios.filter((c) => c.dimensao_id === dimId)
    if (crits.length === 0) return 0
    let filledCount = 0
    const sum = crits.reduce((acc, c) => {
      const nota = notas[c.id]?.nota || 0
      if (nota > 0) filledCount++
      return acc + nota
    }, 0)
    return filledCount > 0 ? sum / filledCount : 0
  }

  const getTypeScore = (tipo: string, customCriterios: any[]) => {
    const validDims = dimensoes.filter(
      (d) =>
        (d.tipo_dimensao || 'Performance').toLowerCase() === tipo.toLowerCase() &&
        customCriterios.some((c) => c.dimensao_id === d.id),
    )
    if (validDims.length === 0) return 0
    let totalWeightedScore = 0
    let totalWeight = 0
    validDims.forEach((d) => {
      const dimScore = getDimensionScore(d.id, customCriterios)
      if (dimScore > 0) {
        totalWeightedScore += dimScore * (d.peso || 0)
        totalWeight += d.peso || 0
      }
    })
    return totalWeight > 0 ? totalWeightedScore / totalWeight : 0
  }

  const getOverallScore = (customCriterios: any[]) => {
    const validDims = dimensoes.filter((d) => customCriterios.some((c) => c.dimensao_id === d.id))
    if (validDims.length === 0) return 0
    let totalWeightedScore = 0
    let totalWeight = 0
    validDims.forEach((d) => {
      const dimScore = getDimensionScore(d.id, customCriterios)
      if (dimScore > 0) {
        totalWeightedScore += dimScore * (d.peso || 0)
        totalWeight += d.peso || 0
      }
    })
    return totalWeight > 0 ? totalWeightedScore / totalWeight : 0
  }

  const getDimensionScoresData = (customCriterios: any[]) => {
    const validDims = dimensoes.filter((d) => customCriterios.some((c) => c.dimensao_id === d.id))
    return validDims.map((d) => ({
      name: d.nome,
      id: d.id,
      score: Number(getDimensionScore(d.id, customCriterios).toFixed(1)),
    }))
  }

  const getHistoricalData = () => {
    return historicoAvaliacoes.map((av) => {
      let totalWeightedScore = 0
      let totalWeight = 0
      const evaluatedCritIds = av.notas?.map((n: any) => n.criterio_id) || []

      const validDims = dimensoes.filter((d) =>
        criterios.some((c) => c.dimensao_id === d.id && evaluatedCritIds.includes(c.id)),
      )

      validDims.forEach((d) => {
        const crits = criterios.filter(
          (c) => c.dimensao_id === d.id && evaluatedCritIds.includes(c.id),
        )
        let filledCount = 0
        const sum = crits.reduce((acc, c) => {
          const notaObj = av.notas?.find((n: any) => n.criterio_id === c.id)
          const notaVal = notaObj?.nota || 0
          if (notaVal > 0) filledCount++
          return acc + notaVal
        }, 0)
        const dimScore = filledCount > 0 ? sum / filledCount : 0

        if (dimScore > 0) {
          totalWeightedScore += dimScore * (d.peso || 0)
          totalWeight += d.peso || 0
        }
      })

      return {
        ciclo: av.ciclo,
        data: new Date(av.data_limite).toLocaleDateString('pt-BR'),
        pontuacao: totalWeight > 0 ? Number((totalWeightedScore / totalWeight).toFixed(1)) : 0,
      }
    })
  }

  const handleGeneratePDI = async (customCriterios: any[]) => {
    if (!selectedAvaliacao) return
    const scores = getDimensionScoresData(customCriterios)
    if (scores.length === 0) return

    const sorted = [...scores].sort((a, b) => a.score - b.score)
    const lowest = sorted[0]

    const actualGestor = getEvaluatedManager(selectedAvaliacao)
    const actualGestorId = actualGestor?.id || null

    try {
      const { error } = await supabase.from('pdis' as any).insert({
        colaborador_id: selectedAvaliacao.colaborador_id,
        gestor_id: actualGestorId,
        objetivo: `Desenvolver competências em: ${lowest.name}`,
        descricao: `PDI gerado automaticamente a partir do ciclo ${selectedAvaliacao.ciclo}. Área de foco identificada com menor pontuação (${lowest.score.toFixed(1)}): ${lowest.name}.`,
        status: 'Em andamento',
        progresso: 0,
        data_limite: new Date(new Date().setMonth(new Date().getMonth() + 3))
          .toISOString()
          .split('T')[0],
      })

      if (error) throw error

      toast({
        title: 'PDI Gerado com Sucesso',
        description: `Um Plano de Desenvolvimento para '${lowest.name}' foi criado.`,
        className: 'bg-[#2ecc71] text-white border-none',
      })
    } catch (error) {
      toast({ title: 'Erro ao gerar PDI', variant: 'destructive' })
    }
  }

  const filteredAvaliacoes = avaliacoes.filter((av) => {
    if (filters.colaborador !== 'all' && av.colaborador_id !== filters.colaborador) return false

    const actualGestor = getEvaluatedManager(av)
    const actualGestorId = actualGestor?.id
    if (filters.gestor !== 'all' && actualGestorId !== filters.gestor) return false

    if (filters.ciclo !== 'all' && av.ciclo !== filters.ciclo) return false

    if (filters.status !== 'all') {
      const isAtrasado = av.status === 'Pendente' && new Date(av.data_limite) < new Date()
      const computedStatus = isAtrasado ? 'Atrasado' : av.status
      if (computedStatus !== filters.status) return false
    }

    return true
  })

  const openEditModal = (av: any) => {
    setEditingEvaluation({
      ...av,
      dataVencimento: av.data_vencimento || av.data_limite,
      observacoes: av.descricao || '',
    })
    setIsEditModalOpen(true)
  }

  const handleUpdateEvaluation = async () => {
    try {
      const { error } = await supabase
        .from('avaliacoes')
        .update({
          status: editingEvaluation.status,
          data_vencimento: editingEvaluation.dataVencimento,
          data_limite: editingEvaluation.dataVencimento,
          descricao: editingEvaluation.observacoes,
        })
        .eq('id', editingEvaluation.id)

      if (error) throw error

      toast({
        title: 'Avaliação atualizada com sucesso!',
        className: 'bg-[#2ecc71] text-white border-none',
      })

      setIsEditModalOpen(false)
      fetchData()
    } catch (error) {
      toast({ title: 'Erro ao atualizar avaliação', variant: 'destructive' })
    }
  }

  const renderDimensionList = (tipo: string, titulo: string, customCriterios: any[]) => {
    const filteredDims = dimensoes.filter(
      (d) => (d.tipo_dimensao || 'Performance').toLowerCase() === tipo.toLowerCase(),
    )
    const dimsWithCriteria = filteredDims.filter((dim) =>
      customCriterios.some((c) => c.dimensao_id === dim.id),
    )

    if (dimsWithCriteria.length === 0) {
      return (
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-3 border-b-2 border-[#f9c3ad]/50">
            <div>
              <h2 className="text-2xl font-black text-[#ea5543] tracking-tight flex items-center gap-2">
                {titulo}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Avaliação de {titulo.toLowerCase()} do colaborador.
              </p>
            </div>
            <div className="bg-[#f9c3ad]/10 px-4 py-2 rounded-xl border border-[#f9c3ad]/30 flex flex-col items-end shrink-0 shadow-sm opacity-50">
              <span className="text-[10px] uppercase font-bold text-[#ea5543] tracking-wider mb-0.5">
                Média {titulo}
              </span>
              <span className="text-2xl font-black text-slate-400">-</span>
            </div>
          </div>
          <div className="bg-white border border-[#f9c3ad]/30 rounded-xl p-8 shadow-sm flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-[#f9c3ad]/20 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-[#ea5543]" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">
              Nenhum critério cadastrado para este cargo
            </h3>
            <p className="text-slate-500 max-w-md">
              Não foram encontrados critérios de {titulo.toLowerCase()} específicos para o cargo
              deste colaborador.
            </p>
          </div>
        </div>
      )
    }

    const typeScore = getTypeScore(tipo, customCriterios)

    return (
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-3 border-b-2 border-[#f9c3ad]/50">
          <div>
            <h2 className="text-2xl font-black text-[#ea5543] tracking-tight flex items-center gap-2">
              {titulo}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Avaliação de {titulo.toLowerCase()} do colaborador.
            </p>
          </div>
          <div className="bg-[#f9c3ad]/10 px-4 py-2 rounded-xl border border-[#f9c3ad]/30 flex flex-col items-end shrink-0 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-[#ea5543] tracking-wider mb-0.5">
              Média {titulo}
            </span>
            <span className={cn('text-2xl font-black', getScoreTextColor(typeScore))}>
              {typeScore.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="space-y-8">
          {dimsWithCriteria.map((dim) => {
            const crits = customCriterios.filter((c) => c.dimensao_id === dim.id)
            const dimScore = getDimensionScore(dim.id, customCriterios)

            return (
              <div
                key={dim.id}
                className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm"
              >
                <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                      {dim.nome}
                      <Badge
                        variant="secondary"
                        className="font-normal bg-slate-100 text-slate-600 border-none shadow-none"
                      >
                        Peso: {dim.peso}%
                      </Badge>
                    </h3>
                    {dim.descricao && (
                      <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                        {dim.descricao}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">
                      Média Dimensão
                    </span>
                    <span
                      className={cn(
                        'text-2xl font-bold bg-slate-50 px-3 py-1 rounded-lg border',
                        getScoreTextColor(dimScore),
                      )}
                    >
                      {dimScore.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {crits.map((crit) => (
                    <div
                      key={crit.id}
                      className="bg-white p-5 rounded-lg border border-slate-100 flex flex-col gap-4 transition-all hover:border-[#f9c3ad]/50 hover:shadow-md"
                    >
                      <div className="flex justify-between items-start gap-6">
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-800 text-base flex items-start sm:items-center gap-2">
                            {(notas[crit.id]?.nota || 0) > 0 ? (
                              <CheckCircle2 className="w-5 h-5 text-[#2ecc71] shrink-0 mt-0.5 sm:mt-0" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5 sm:mt-0" />
                            )}
                            <span>{crit.titulo}</span>
                          </h4>
                          {crit.descricao && (
                            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed pl-7">
                              {crit.descricao}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-center gap-2 shrink-0">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Nota
                          </span>
                          {isReadOnly ? (
                            <button
                              onClick={handleUnauthorizedEdit}
                              className={cn(
                                'w-14 h-14 rounded-full border-4 font-bold text-xl shadow-sm flex-shrink-0 flex items-center justify-center cursor-not-allowed opacity-80',
                                getBubbleColor(notas[crit.id]?.nota),
                              )}
                            >
                              {notas[crit.id]?.nota || '-'}
                            </button>
                          ) : (
                            <Popover>
                              <PopoverTrigger asChild>
                                <button
                                  className={cn(
                                    'w-14 h-14 rounded-full border-4 font-bold text-xl transition-transform shadow-sm flex-shrink-0 flex items-center justify-center hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#f9c3ad]/50',
                                    getBubbleColor(notas[crit.id]?.nota),
                                  )}
                                >
                                  {notas[crit.id]?.nota || '-'}
                                </button>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-[320px] p-4 bg-white rounded-xl shadow-2xl border-slate-200"
                                align="end"
                              >
                                <p className="text-sm font-semibold mb-3 text-slate-700 text-center">
                                  Atribuir Nota (1 a 10)
                                </p>
                                <div className="flex flex-wrap gap-2 justify-center">
                                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                                    <button
                                      key={n}
                                      onClick={() => updateNota(crit.id, n)}
                                      className={cn(
                                        'w-11 h-11 rounded-full font-bold text-sm transition-transform hover:scale-110 shadow-sm border-2',
                                        getBubbleColor(n),
                                        notas[crit.id]?.nota === n
                                          ? 'ring-4 ring-offset-2 ring-slate-300 scale-110 border-white'
                                          : 'border-transparent',
                                      )}
                                    >
                                      {n}
                                    </button>
                                  ))}
                                </div>
                              </PopoverContent>
                            </Popover>
                          )}
                        </div>
                      </div>

                      <div
                        onClick={isReadOnly ? handleUnauthorizedEdit : undefined}
                        className="pt-2 pl-7"
                      >
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
                          Observações / Justificativas
                        </label>
                        <Textarea
                          readOnly={isReadOnly}
                          placeholder={
                            isReadOnly
                              ? 'Nenhuma observação registrada.'
                              : 'Adicione justificativas detalhadas para a nota atribuída...'
                          }
                          value={notas[crit.id]?.observacao || ''}
                          onChange={(e) => updateObs(crit.id, e.target.value)}
                          className={cn(
                            'resize-none min-h-[80px] bg-slate-50/50 focus:bg-white transition-colors border-slate-200',
                            isReadOnly &&
                              'cursor-not-allowed opacity-80 focus:ring-0 focus:border-slate-200 bg-slate-100',
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        {!isReadOnly && (
          <div className="mt-8 flex justify-end border-t border-slate-200 pt-6">
            <Button
              variant="outline"
              onClick={handleSaveDraft}
              className="border-[#ee725f] text-[#ea5543] hover:bg-[#f9c3ad]/20 font-medium bg-white shadow-sm"
            >
              Salvar e Continuar Depois
            </Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Gestão de Avaliações</h1>
        {(profile?.role === 'Admin' || profile?.role === 'RH' || profile?.role === 'Gestor') && (
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-[#ea5543] hover:bg-[#ee725f] text-white shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Criar Avaliação
          </Button>
        )}
      </div>

      {notificacoes.length > 0 && (
        <div className="space-y-3">
          {notificacoes.map((notif) => (
            <Alert
              key={notif.id}
              className="bg-[#f9c3ad]/20 border-[#ea5543] text-foreground flex items-start gap-3"
            >
              <BellRing className="h-5 w-5 stroke-[#ea5543] mt-0.5 shrink-0" />
              <div className="flex-1">
                <AlertTitle className="text-[#ea5543] text-base">{notif.titulo}</AlertTitle>
                <AlertDescription className="text-sm mt-1 text-slate-700">
                  {notif.mensagem}
                </AlertDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => markNotificationAsRead(notif.id)}
                className="shrink-0 text-[#ea5543] hover:bg-[#ea5543]/10 hover:text-[#ea5543] h-8"
              >
                <CheckCircle2 className="h-4 w-4 mr-1" />
                Marcar como lida
              </Button>
            </Alert>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Select
            value={filters.colaborador}
            onValueChange={(v) => setFilters((f) => ({ ...f, colaborador: v }))}
          >
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Filtrar por Colaborador" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Colaboradores</SelectItem>
              {colaboradores.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.gestor}
            onValueChange={(v) => setFilters((f) => ({ ...f, gestor: v }))}
          >
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Filtrar por Gestor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Gestores</SelectItem>
              {colaboradores
                .filter((c) => c.eh_gestor)
                .map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.ciclo}
            onValueChange={(v) => setFilters((f) => ({ ...f, ciclo: v }))}
          >
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Filtrar por Ciclo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Ciclos</SelectItem>
              {(() => {
                const uniqueCiclos = new Map()
                avaliacoes.forEach((av) => {
                  if (av.ciclo) {
                    uniqueCiclos.set(av.ciclo, { id: av.ciclo, label: av.ciclo })
                  }
                })
                return Array.from(uniqueCiclos.values())
                  .sort((a, b) => a.label.localeCompare(b.label))
                  .map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.label}
                    </SelectItem>
                  ))
              })()}
            </SelectContent>
          </Select>

          <Select
            value={filters.status}
            onValueChange={(v) => setFilters((f) => ({ ...f, status: v }))}
          >
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Filtrar por Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Status</SelectItem>
              <SelectItem value="Pendente">Pendente</SelectItem>
              <SelectItem value="Em Andamento">Em Andamento</SelectItem>
              <SelectItem value="Concluído">Concluída</SelectItem>
              <SelectItem value="Cancelado">Cancelada</SelectItem>
              <SelectItem value="Atrasado">Atrasada</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Colaborador</TableHead>
                <TableHead>Gestor</TableHead>
                <TableHead>Ciclo</TableHead>
                <TableHead>Tipo de Ciclo</TableHead>
                <TableHead>Data de Vencimento</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    Carregando avaliações...
                  </TableCell>
                </TableRow>
              ) : filteredAvaliacoes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Nenhuma avaliação encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAvaliacoes.map((av) => {
                  const actualGestor = getEvaluatedManager(av)
                  const gestorNome = actualGestor?.nome
                  const isManagerOfColab = actualGestor?.id === myColabId

                  const canEditAv =
                    (profile?.role === 'Admin' || profile?.role === 'RH' || isManagerOfColab) &&
                    av.status !== 'Concluído'

                  return (
                    <TableRow
                      key={av.id}
                      className="cursor-pointer hover:bg-slate-50 transition-colors"
                      onClick={() => openEvaluation(av)}
                    >
                      <TableCell className="font-medium">{av.colaborador?.nome || 'N/A'}</TableCell>
                      <TableCell>
                        {gestorNome ? (
                          gestorNome
                        ) : (
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ea5543] bg-[#f9c3ad]/20 border border-[#ee725f]/30 rounded-md px-2 py-1.5 max-w-[200px] leading-tight shadow-sm">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            Nenhum gestor responsável encontrado para este colaborador
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {av.ciclo}
                          {av.ciclo_recorrente && (
                            <Repeat
                              className="w-3.5 h-3.5 text-[#ea5543]"
                              title="Ciclo Recorrente"
                            />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {av.tipo_ciclo ? (
                          <Badge
                            className={cn(
                              'text-white hover:opacity-90 border-none font-medium',
                              av.tipo_ciclo === 'Experiência'
                                ? 'bg-[#ee725f]'
                                : av.tipo_ciclo === 'Recorrente'
                                  ? 'bg-[#ea5543]'
                                  : 'bg-slate-500',
                            )}
                          >
                            {av.tipo_ciclo}
                          </Badge>
                        ) : (
                          <span className="text-sm text-slate-500">Manual</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {av.data_vencimento
                          ? new Date(av.data_vencimento + 'T12:00:00Z').toLocaleDateString('pt-BR')
                          : new Date(av.data_limite + 'T12:00:00Z').toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            'px-2 py-1 shadow-none border-none font-medium whitespace-nowrap',
                            av.status === 'Concluído'
                              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                              : av.status === 'Em Andamento'
                                ? 'bg-[#f9c3ad]/50 text-[#ea5543] hover:bg-[#f9c3ad]/50'
                                : av.status === 'Atrasado' ||
                                    (av.status === 'Pendente' &&
                                      new Date(av.data_limite) < new Date())
                                  ? 'bg-rose-100 text-rose-700 hover:bg-rose-100'
                                  : 'bg-orange-100 text-orange-700 hover:bg-orange-100',
                          )}
                        >
                          {av.status === 'Pendente' && new Date(av.data_limite) < new Date()
                            ? 'Atrasado'
                            : av.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {(profile?.role === 'Admin' || profile?.role === 'RH') && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                openEditModal(av)
                              }}
                              className="border-slate-300 text-slate-600 hover:bg-slate-100"
                            >
                              Editar
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              openEvaluation(av)
                            }}
                            className={cn(
                              'border-[#ea5543] hover:bg-[#f9c3ad]',
                              canEditAv
                                ? 'text-[#ea5543]'
                                : 'text-muted-foreground border-muted-foreground hover:bg-muted',
                            )}
                          >
                            {canEditAv ? 'Responder' : 'Visualizar'}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl text-[#ea5543]">Criar Nova Avaliação</DialogTitle>
            <DialogDescription>
              Preencha os dados abaixo para criar uma avaliação manual.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>
                Colaborador <span className="text-[#ea5543]">*</span>
              </Label>
              <Select value={newEvaluation.colaboradorId} onValueChange={handleColaboradorChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um colaborador" />
                </SelectTrigger>
                <SelectContent>
                  {colaboradores
                    .filter((c) => c.status === 'Ativo')
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>
                Gestor Responsável <span className="text-[#ea5543]">*</span>
              </Label>
              <Select
                value={newEvaluation.gestorId}
                onValueChange={(v) => setNewEvaluation({ ...newEvaluation, gestorId: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o gestor" />
                </SelectTrigger>
                <SelectContent>
                  {colaboradores
                    .filter((c) => c.eh_gestor && c.status === 'Ativo')
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>
                Data Limite <span className="text-[#ea5543]">*</span>
              </Label>
              <Input
                type="date"
                value={newEvaluation.dataLimite}
                onChange={(e) => setNewEvaluation({ ...newEvaluation, dataLimite: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>
                Status <span className="text-[#ea5543]">*</span>
              </Label>
              <Select
                value={newEvaluation.status}
                onValueChange={(v) => setNewEvaluation({ ...newEvaluation, status: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pendente">Pendente</SelectItem>
                  <SelectItem value="Concluído">Concluída</SelectItem>
                  <SelectItem value="Cancelado">Cancelada</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Descrição (Opcional)</Label>
              <Textarea
                placeholder="Adicione uma descrição..."
                value={newEvaluation.descricao}
                onChange={(e) => setNewEvaluation({ ...newEvaluation, descricao: e.target.value })}
                className="resize-none"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleCreateEvaluation}
              disabled={
                !newEvaluation.colaboradorId || !newEvaluation.gestorId || !newEvaluation.dataLimite
              }
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl text-[#ea5543]">Editar Avaliação</DialogTitle>
            <DialogDescription>
              Altere o status, data de vencimento ou adicione observações.
            </DialogDescription>
          </DialogHeader>
          {editingEvaluation && (
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Colaborador</Label>
                <Input
                  value={editingEvaluation.colaborador?.nome || ''}
                  disabled
                  className="bg-slate-50"
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo de Ciclo</Label>
                <Input
                  value={editingEvaluation.tipo_ciclo || 'Manual'}
                  disabled
                  className="bg-slate-50"
                />
              </div>
              <div className="space-y-2">
                <Label>Data de Vencimento</Label>
                <Input
                  type="date"
                  value={editingEvaluation.dataVencimento}
                  onChange={(e) =>
                    setEditingEvaluation({ ...editingEvaluation, dataVencimento: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={editingEvaluation.status}
                  onValueChange={(v) => setEditingEvaluation({ ...editingEvaluation, status: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pendente">Pendente</SelectItem>
                    <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                    <SelectItem value="Concluído">Concluída</SelectItem>
                    <SelectItem value="Cancelado">Cancelada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Observações</Label>
                <Textarea
                  placeholder="Adicione observações..."
                  value={editingEvaluation.observacoes}
                  onChange={(e) =>
                    setEditingEvaluation({ ...editingEvaluation, observacoes: e.target.value })
                  }
                  className="resize-none h-24"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleUpdateEvaluation}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!selectedAvaliacao}
        onOpenChange={(o) => {
          if (!o) {
            setSelectedAvaliacao(null)
            setActiveTab('performance')
            setTimeout(() => setIsFullscreen(false), 300)
          }
        }}
      >
        <DialogContent
          className={cn(
            'flex flex-col p-0 overflow-hidden transition-all duration-300',
            isFullscreen
              ? 'max-w-[100vw] w-screen h-[100dvh] m-0 sm:rounded-none border-0'
              : 'max-w-5xl h-[90vh]',
          )}
        >
          <DialogHeader className="p-6 border-b bg-white pb-4 shrink-0">
            <div className="flex flex-col md:flex-row items-start justify-between gap-4 pr-6 sm:pr-8">
              <div className="flex-1">
                <DialogTitle className="text-2xl text-[#ea5543] flex items-center gap-3">
                  <span>Avaliação: {selectedAvaliacao?.colaborador?.nome}</span>
                  {isReadOnly && (
                    <Badge
                      variant="outline"
                      className="text-muted-foreground border-muted-foreground ml-2"
                    >
                      Modo Leitura
                    </Badge>
                  )}
                  {selectedAvaliacao?.ciclo_recorrente && (
                    <Badge className="bg-[#ee725f] hover:bg-[#ee725f]/90 ml-2">Recorrente</Badge>
                  )}
                </DialogTitle>
                <DialogDescription className="mt-2 text-base">
                  {isReadOnly
                    ? 'Você está visualizando os detalhes desta avaliação.'
                    : `Preencha as notas de 1 a 10. A avaliação será concluída ao ser salva.`}
                </DialogDescription>
                <div className="text-sm text-muted-foreground mt-2 flex flex-wrap items-center gap-y-2 gap-x-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="flex items-center gap-1">
                    Gestor Responsável:{' '}
                    <strong className="text-slate-700">
                      {getEvaluatedManager(selectedAvaliacao)?.nome || 'Não atribuído'}
                    </strong>
                  </span>
                  <span className="text-slate-300 hidden sm:inline">|</span>
                  <span className="flex items-center gap-1">
                    Ciclo:{' '}
                    <strong className="text-slate-700">{selectedAvaliacao?.ciclo || 'N/A'}</strong>
                  </span>
                  <span className="text-slate-300 hidden sm:inline">|</span>
                  <span className="flex items-center gap-1">
                    Tipo:{' '}
                    <strong className="text-slate-700">
                      {selectedAvaliacao?.tipo_ciclo || 'Manual'}
                    </strong>
                  </span>
                  <span className="text-slate-300 hidden sm:inline">|</span>
                  <span className="flex items-center gap-1">
                    Data Vencimento:{' '}
                    <strong className="text-slate-700">
                      {selectedAvaliacao?.data_vencimento
                        ? new Date(
                            selectedAvaliacao.data_vencimento + 'T12:00:00Z',
                          ).toLocaleDateString('pt-BR')
                        : selectedAvaliacao?.data_limite
                          ? new Date(
                              selectedAvaliacao.data_limite + 'T12:00:00Z',
                            ).toLocaleDateString('pt-BR')
                          : 'N/A'}
                    </strong>
                  </span>
                  <span className="text-slate-300 hidden sm:inline">|</span>
                  <span className="flex items-center gap-1">
                    Status: <strong className="text-slate-700">{selectedAvaliacao?.status}</strong>
                  </span>
                </div>
                {selectedAvaliacao?.descricao && (
                  <div className="mt-3 bg-blue-50/50 p-3 rounded-md border border-blue-100">
                    <span className="text-xs font-semibold text-blue-800 uppercase tracking-wider block mb-1">
                      Observações:
                    </span>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {selectedAvaliacao.descricao}
                    </p>
                  </div>
                )}
                {selectedAvaliacao?.data_ultima_edicao && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#ea5543] bg-[#f9c3ad]/10 border border-[#f9c3ad]/50 rounded-md px-2.5 py-1">
                    <Clock className="w-3.5 h-3.5" />
                    Última edição em:{' '}
                    {new Date(selectedAvaliacao.data_ultima_edicao).toLocaleString('pt-BR', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </div>
                )}
                {selectedAvaliacao && !getEvaluatedManager(selectedAvaliacao) && (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#ea5543] bg-[#f9c3ad]/20 border border-[#ee725f]/30 rounded-md px-2 py-1.5 leading-tight shadow-sm block">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    Atenção: Nenhum gestor responsável encontrado para este colaborador.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="text-[#ea5543] border-[#ea5543]/30 hover:bg-[#f9c3ad]/20 hover:text-[#ea5543] flex items-center gap-2 shadow-sm order-2 md:order-1"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-4 h-4" />
                      <span>Minimizar</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-4 h-4" />
                      <span>Expandir</span>
                    </>
                  )}
                </Button>

                <div className="bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-200 flex flex-col items-center min-w-[120px] sm:min-w-[140px] shadow-sm order-1 md:order-2">
                  <span className="text-xs uppercase font-bold text-slate-500 mb-1 flex items-center gap-1">
                    <Calculator className="w-3 h-3" /> Média Geral
                  </span>
                  <span
                    className={cn(
                      'text-3xl sm:text-4xl font-black tracking-tight',
                      getScoreTextColor(getOverallScore(currentCriterios)),
                    )}
                  >
                    {getOverallScore(currentCriterios).toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          </DialogHeader>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex-1 flex flex-col min-h-0"
          >
            {selectedAvaliacao &&
              selectedAvaliacao.status !== 'Concluído' &&
              !isReadOnly &&
              requiredCriteria.length > 0 && (
                <div className="px-4 sm:px-6 py-3.5 bg-white border-b border-slate-200 shrink-0 z-10 shadow-sm">
                  <div className="flex flex-col gap-3">
                    {(() => {
                      const allData = getProgressData(requiredCriteria)
                      const colorClass =
                        allData.pct <= 33
                          ? 'text-[#ea5543]'
                          : allData.pct <= 66
                            ? 'text-[#ffc107]'
                            : 'text-[#2ecc71]'
                      return (
                        <div>
                          <div className="flex justify-between items-end mb-1.5">
                            <span className="text-sm font-bold uppercase tracking-wider text-slate-700">
                              Progresso Geral
                            </span>
                            <span className="text-sm font-semibold text-slate-600 flex items-center gap-1.5">
                              <span className={cn('text-lg font-black', colorClass)}>
                                {allData.pct}%
                              </span>
                              <span>
                                - {allData.filled} de {allData.total} critérios preenchidos
                              </span>
                            </span>
                          </div>
                          <Progress
                            value={allData.pct}
                            className="h-2.5 bg-slate-100 border border-slate-200/60"
                            indicatorClassName={getProgressColor(allData.pct)}
                          />
                        </div>
                      )
                    })()}

                    {(performanceCriterios.length > 0 || potencialCriterios.length > 0) && (
                      <div className="grid grid-cols-2 gap-6">
                        {performanceCriterios.length > 0 &&
                          (() => {
                            const pData = getProgressData(performanceCriterios)
                            return (
                              <div>
                                <div className="text-[11px] sm:text-xs mb-1 text-slate-600 font-medium">
                                  <span className="font-bold text-slate-700 uppercase tracking-wide mr-1">
                                    Performance:
                                  </span>
                                  {pData.pct}% ({pData.filled} de {pData.total})
                                </div>
                                <Progress
                                  value={pData.pct}
                                  className="h-1.5 bg-slate-100"
                                  indicatorClassName="bg-[#ee725f]"
                                />
                              </div>
                            )
                          })()}

                        {potencialCriterios.length > 0 &&
                          (() => {
                            const potData = getProgressData(potencialCriterios)
                            return (
                              <div>
                                <div className="text-[11px] sm:text-xs mb-1 text-slate-600 font-medium">
                                  <span className="font-bold text-slate-700 uppercase tracking-wide mr-1">
                                    Potencial:
                                  </span>
                                  {potData.pct}% ({potData.filled} de {potData.total})
                                </div>
                                <Progress
                                  value={potData.pct}
                                  className="h-1.5 bg-slate-100"
                                  indicatorClassName="bg-[#ee725f]"
                                />
                              </div>
                            )
                          })()}
                      </div>
                    )}
                  </div>
                </div>
              )}

            <div className="px-4 sm:px-6 py-3 border-b bg-white shrink-0 shadow-sm z-10">
              <TabsList
                className={cn(
                  'w-full grid bg-slate-100 p-1.5 rounded-xl h-auto',
                  selectedAvaliacao?.status === 'Concluído' ? 'grid-cols-3' : 'grid-cols-2',
                )}
              >
                <TabsTrigger
                  value="performance"
                  className="data-[state=active]:bg-white data-[state=active]:text-[#ea5543] data-[state=active]:shadow-md rounded-lg py-2 sm:py-2.5 font-bold text-xs sm:text-sm transition-all"
                >
                  Performance
                </TabsTrigger>
                <TabsTrigger
                  value="potencial"
                  className="data-[state=active]:bg-white data-[state=active]:text-[#ea5543] data-[state=active]:shadow-md rounded-lg py-2 sm:py-2.5 font-bold text-xs sm:text-sm transition-all"
                >
                  Potencial
                </TabsTrigger>
                {selectedAvaliacao?.status === 'Concluído' && (
                  <TabsTrigger
                    value="resultados"
                    className="data-[state=active]:bg-white data-[state=active]:text-[#ea5543] data-[state=active]:shadow-md rounded-lg py-2 sm:py-2.5 font-bold text-xs sm:text-sm transition-all"
                  >
                    Resultados
                  </TabsTrigger>
                )}
              </TabsList>
            </div>

            <ScrollArea className="flex-1 bg-slate-50/50">
              <div className="p-4 sm:p-6 pb-8">
                <TabsContent value="performance" className="mt-0 focus-visible:outline-none">
                  {renderDimensionList('performance', 'Performance', currentCriterios)}
                </TabsContent>
                <TabsContent value="potencial" className="mt-0 focus-visible:outline-none">
                  {renderDimensionList('potencial', 'Potencial', currentCriterios)}
                </TabsContent>
                {selectedAvaliacao?.status === 'Concluído' && (
                  <TabsContent
                    value="resultados"
                    className="mt-0 focus-visible:outline-none space-y-6"
                  >
                    <div className="bg-white border border-[#f9c3ad]/30 rounded-xl p-6 shadow-sm mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-black text-[#ea5543] tracking-tight flex items-center gap-2">
                          Resultados da Avaliação
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                          Análise gráfica e histórico de avaliações do colaborador.
                        </p>
                      </div>
                      <div className="bg-[#f9c3ad]/10 px-4 py-2 rounded-xl border border-[#f9c3ad]/30 flex flex-col items-end shrink-0 shadow-sm">
                        <span className="text-[10px] uppercase font-bold text-[#ea5543] tracking-wider mb-0.5">
                          Média Geral
                        </span>
                        <span
                          className={cn(
                            'text-2xl font-black',
                            getScoreTextColor(getOverallScore(currentCriterios)),
                          )}
                        >
                          {getOverallScore(currentCriterios).toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <AvaliacoesResumo
                      scoresData={getDimensionScoresData(currentCriterios)}
                      historicalData={getHistoricalData()}
                      onGeneratePDI={() => handleGeneratePDI(currentCriterios)}
                      showPDIButton={profile?.role !== 'Colaborador'}
                    />
                  </TabsContent>
                )}
              </div>
            </ScrollArea>
          </Tabs>

          <DialogFooter className="p-4 border-t bg-white mt-auto shrink-0 flex flex-col sm:flex-row sm:justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setSelectedAvaliacao(null)}
              className="font-medium order-3 sm:order-1"
            >
              {isReadOnly ? 'Fechar' : 'Cancelar'}
            </Button>
            {!isReadOnly && (
              <>
                <Button
                  variant="outline"
                  onClick={handleSaveDraft}
                  className="border-[#f9c3ad] text-[#ea5543] hover:bg-[#f9c3ad]/20 font-medium order-2 sm:order-2"
                >
                  Salvar e Continuar Depois
                </Button>
                <Button
                  onClick={handleSaveEvaluation}
                  className="bg-[#ea5543] hover:bg-[#ee725f] text-white px-8 font-semibold shadow-sm transition-transform active:scale-[0.98] order-1 sm:order-3"
                >
                  Concluir Avaliação
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
