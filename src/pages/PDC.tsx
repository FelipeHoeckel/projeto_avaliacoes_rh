import { useState, useEffect, useMemo } from 'react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
import {
  TrendingUp,
  Activity,
  Crosshair,
  Target,
  BrainCircuit,
  Users,
  AlertCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { cn } from '@/lib/utils'
import { Check, ChevronsUpDown, X } from 'lucide-react'

const chartConfigMediaGeral = {
  media: { label: 'Média', color: 'hsl(var(--primary))' },
}
const chartConfigPerf = {
  perf: { label: 'Performance', color: '#3b82f6' },
}
const chartConfigPot = {
  pot: { label: 'Potencial', color: '#8b5cf6' },
}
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
  const { user } = useAuth()
  const [gestores, setGestores] = useState<any[]>([])
  const [setores, setSetores] = useState<any[]>([])
  const [selectedAvaliador, setSelectedAvaliador] = useState<string>('')
  const [selectedColaboradores, setSelectedColaboradores] = useState<string[]>([])
  const [selectedSetores, setSelectedSetores] = useState<string[]>([])
  const [filterGestor, setFilterGestor] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [rawAvaliacoes, setRawAvaliacoes] = useState<any[]>([])
  const [openAvaliador, setOpenAvaliador] = useState(false)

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
    if (!selectedAvaliador) {
      setRawAvaliacoes([])
      return
    }

    async function fetchTeamData() {
      setLoading(true)
      try {
        const query = supabase
          .from('avaliacoes')
          .select(`
            id, ciclo, data_vencimento, created_at, status,
            colaborador:colaboradores!avaliacoes_colaborador_id_fkey(
              id, nome, status, eh_gestor,
              historico_setores(setor_id, status, setor:setores(id, nome))
            ),
            respostas:respostas_avaliacao(
              nota,
              criterio:criterios_avaliacao(
                dimensao:dimensoes_avaliacao(nome, tipo_dimensao)
              )
            )
          `)
          .eq('gestor_id', selectedAvaliador)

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

  const availableColaboradores = useMemo(() => {
    const map = new Map()
    rawAvaliacoes.forEach((av) => {
      const colab = Array.isArray(av.colaborador) ? av.colaborador[0] : av.colaborador
      if (colab && colab.status === 'Ativo') {
        map.set(colab.id, colab)
      }
    })
    return Array.from(map.values()).sort((a: any, b: any) => a.nome.localeCompare(b.nome))
  }, [rawAvaliacoes])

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

      return true
    })
  }, [rawAvaliacoes, selectedColaboradores, selectedSetores, filterGestor])

  const teamData = useMemo(() => {
    const membersMap = new Map()
    const dimensoesMap = new Map()
    const evolutionMap = new Map()

    filteredAvaliacoes.forEach((av: any) => {
      const colab = Array.isArray(av.colaborador) ? av.colaborador[0] : av.colaborador
      if (!membersMap.has(colab.id)) {
        membersMap.set(colab.id, {
          id: colab.id,
          nome: colab.nome,
          performanceSum: 0,
          performanceCount: 0,
          potencialSum: 0,
          potencialCount: 0,
          evalCount: 0,
          hasPendente: false,
          hasConcluidas: false,
        })
      }
      const member = membersMap.get(colab.id)!

      if (av.status === 'Concluído') {
        member.hasConcluidas = true
        let perfSum = 0,
          perfCount = 0,
          potSum = 0,
          potCount = 0

        const dateObj = new Date(av.data_vencimento || av.created_at || '2099-01-01')
        const day = String(dateObj.getUTCDate()).padStart(2, '0')
        const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0')
        const year = dateObj.getUTCFullYear()
        const dateKey = `${day}/${month}/${year}`

        if (!evolutionMap.has(dateKey)) {
          evolutionMap.set(dateKey, {
            periodo: dateKey,
            timestamp: new Date(year, dateObj.getUTCMonth(), dateObj.getUTCDate()).getTime(),
            sum: 0,
            count: 0,
            perfSum: 0,
            perfCount: 0,
            potSum: 0,
            potCount: 0,
            dims: {},
          })
        }
        const evo = evolutionMap.get(dateKey)!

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
          if (perfCount > 0) {
            member.performanceSum += perfSum / perfCount
            member.performanceCount++
          }
          if (potCount > 0) {
            member.potencialSum += potSum / potCount
            member.potencialCount++
          }
        }
      } else {
        member.hasPendente = true
      }
    })

    const finalMembers = Array.from(membersMap.values()).map((m: any) => {
      const perf =
        m.performanceCount > 0 ? Number((m.performanceSum / m.performanceCount).toFixed(1)) : 0
      const pot = m.potencialCount > 0 ? Number((m.potencialSum / m.potencialCount).toFixed(1)) : 0

      return {
        id: m.id,
        nome: m.nome,
        performance: perf,
        potencial: pot,
        statusBadge: m.hasConcluidas ? (m.hasPendente ? 'Em andamento' : 'Concluído') : 'Pendente',
      }
    })

    const finalDimensoes = Array.from(dimensoesMap.values()).map((d) => ({
      nome: d.nome,
      media: Number((d.sum / d.count).toFixed(1)),
    }))

    const dynConfig: any = {}
    const finalEvolution = Array.from(evolutionMap.values())
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((e, i) => {
        const res: any = {
          periodo: e.periodo,
          media: e.count > 0 ? Number((e.sum / e.count).toFixed(1)) : 0,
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
          res[safeKey] =
            e.dims[k].count > 0 ? Number((e.dims[k].sum / e.dims[k].count).toFixed(1)) : 0
          if (!dynConfig[safeKey]) {
            dynConfig[safeKey] = { label: k, color: `hsl(${(idx * 50) % 360}, 70%, 50%)` }
          }
        })
        return res
      })

    return {
      members: finalMembers,
      dimensoes: finalDimensoes,
      evolution: finalEvolution,
      configDimensoes: Object.keys(dynConfig).length > 0 ? dynConfig : chartConfigDimensoes,
    }
  }, [filteredAvaliacoes])

  const mediaPerf = useMemo(() => {
    const validMembers = teamData.members.filter((m) => m.performance > 0)
    return validMembers.length > 0
      ? validMembers.reduce((acc, curr) => acc + curr.performance, 0) / validMembers.length
      : 0
  }, [teamData.members])

  const mediaPot = useMemo(() => {
    const validMembers = teamData.members.filter((m) => m.potencial > 0)
    return validMembers.length > 0
      ? validMembers.reduce((acc, curr) => acc + curr.potencial, 0) / validMembers.length
      : 0
  }, [teamData.members])

  const isEmpty = teamData.members.length === 0
  const hasCompletedEvals = teamData.evolution.length > 0
  const isFilterValid = selectedAvaliador !== '' && filterGestor !== ''

  return (
    <div className="space-y-10 animate-fade-in pb-10">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Plano de Desenvolvimento Coletivo
        </h2>
        <p className="text-muted-foreground">
          Acompanhamento de Performance, Potencial e Evolução da Equipe.
        </p>
      </div>

      <div className="flex flex-col gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                      : 'Todos os Colaboradores'}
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
                        Todos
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
                      : 'Todos os Setores'}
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
                        Todos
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
                    onClick={() => setSelectedColaboradores((prev) => prev.filter((x) => x !== id))}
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

      {!isFilterValid ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <CardTitle className="text-xl mb-2">Filtros Obrigatórios</CardTitle>
          <CardDescription>
            Por favor, selecione o Avaliador e o Perfil para visualizar o painel.
          </CardDescription>
        </Card>
      ) : loading ? (
        <div className="space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      ) : isEmpty ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <CardTitle className="text-xl mb-2">Nenhum dado encontrado</CardTitle>
          <CardDescription>
            Não foram encontradas avaliações para os filtros selecionados.
          </CardDescription>
        </Card>
      ) : (
        <Tabs defaultValue="resumo" className="space-y-6">
          <TabsList className="bg-slate-100/50 dark:bg-slate-800/50 w-full sm:w-auto h-auto flex-wrap sm:flex-nowrap p-1">
            <TabsTrigger value="resumo" className="px-6 py-2 w-full sm:w-auto">
              Resumo da Equipe
            </TabsTrigger>
            <TabsTrigger value="historico" className="px-6 py-2 w-full sm:w-auto">
              Evolução Histórica
            </TabsTrigger>
          </TabsList>

          <TabsContent value="resumo" className="space-y-10 animate-fade-in mt-0">
            {/* Membros da Equipe Section */}
            <section className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-6 w-6 text-primary" />
                <h3 className="text-xl font-bold">Resumo da Equipe ({teamData.members.length})</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {teamData.members.map((member: any) => (
                  <Card
                    key={member.id}
                    className="shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <div className="text-base font-bold truncate pr-2" title={member.nome}>
                          {member.nome}
                        </div>
                        <Badge
                          variant={
                            member.statusBadge === 'Concluído'
                              ? 'default'
                              : member.statusBadge === 'Em andamento'
                                ? 'secondary'
                                : 'outline'
                          }
                          className="text-[10px] px-1.5 py-0 whitespace-nowrap"
                        >
                          {member.statusBadge}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-blue-50/50 dark:bg-blue-950/20 p-2.5 rounded-lg border border-blue-100 dark:border-blue-900/50 flex flex-col items-center justify-center">
                          <div className="text-muted-foreground mb-1 text-[11px] uppercase font-semibold tracking-wider">
                            Performance
                          </div>
                          <div className="font-bold text-blue-600 dark:text-blue-400 text-lg leading-none">
                            {member.performance > 0 ? member.performance.toFixed(1) : '-'}
                          </div>
                        </div>
                        <div className="bg-purple-50/50 dark:bg-purple-950/20 p-2.5 rounded-lg border border-purple-100 dark:border-purple-900/50 flex flex-col items-center justify-center">
                          <div className="text-muted-foreground mb-1 text-[11px] uppercase font-semibold tracking-wider">
                            Potencial
                          </div>
                          <div className="font-bold text-purple-600 dark:text-purple-400 text-lg leading-none">
                            {member.potencial > 0 ? member.potencial.toFixed(1) : '-'}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {hasCompletedEvals ? (
              <>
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
                        <div className="text-3xl font-bold text-[#3b82f6]">
                          {mediaPerf.toFixed(1)}
                        </div>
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
                        <div className="text-3xl font-bold text-[#8b5cf6]">
                          {mediaPot.toFixed(1)}
                        </div>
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
                          <Scatter
                            name="Colaboradores"
                            data={teamData.members.filter(
                              (m) => m.performance > 0 || m.potencial > 0,
                            )}
                            fill="hsl(var(--primary))"
                          />
                        </ScatterChart>
                      </ChartContainer>
                    </CardContent>
                  </Card>
                </section>

                {/* Competências Section */}
                {teamData.dimensoes.length > 0 && (
                  <section className="space-y-6">
                    <div className="flex flex-wrap justify-center gap-4">
                      {teamData.dimensoes.map((dim, i) => (
                        <Card key={i} className="min-w-[180px] text-center shadow-sm">
                          <CardContent className="pt-6 pb-6">
                            <div className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                              {dim.nome}
                            </div>
                            <div className="text-2xl font-bold text-primary">
                              {(dim.media || 0).toFixed(1)}
                            </div>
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
                            <ChartTooltip
                              cursor={{ fill: 'transparent' }}
                              content={<ChartTooltipContent />}
                            />
                            <Bar dataKey="media" fill="var(--color-media)" radius={[0, 4, 4, 0]} />
                          </BarChart>
                        </ChartContainer>
                      </CardContent>
                    </Card>
                  </section>
                )}
              </>
            ) : (
              <Card className="flex flex-col items-center justify-center p-8 mt-6 text-center bg-slate-50 dark:bg-slate-900/50">
                <CardTitle className="text-lg mb-2">Sem histórico consolidado</CardTitle>
                <CardDescription>
                  Ainda não existem avaliações concluídas para gerar os gráficos de performance e
                  competências da equipe.
                </CardDescription>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="historico" className="space-y-10 animate-fade-in mt-0">
            {hasCompletedEvals ? (
              <section className="space-y-6">
                {/* Histórico Section */}
                <div className="flex items-center gap-2 mb-4">
                  <BrainCircuit className="h-6 w-6 text-primary" />
                  <h3 className="text-xl font-bold">Evolução Histórica da Equipe</h3>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Média Geral</CardTitle>
                      <CardDescription>Média geral da equipe por período (Diário)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer config={chartConfigMediaGeral} className="h-[300px]">
                        <LineChart data={teamData.evolution}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                          <XAxis dataKey="periodo" />
                          <YAxis domain={[0, 10]} />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <ChartLegend content={<ChartLegendContent />} />
                          <Line
                            type="monotone"
                            dataKey="media"
                            name="Média Geral"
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
                      <CardTitle>Média por Dimensões</CardTitle>
                      <CardDescription>
                        Média por dimensão ao longo do tempo (Diário)
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer config={teamData.configDimensoes} className="h-[300px]">
                        <LineChart data={teamData.evolution}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                          <XAxis dataKey="periodo" />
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
                      <CardTitle>Média de Performance</CardTitle>
                      <CardDescription>
                        Média de performance da equipe por período (Diário)
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer config={chartConfigPerf} className="h-[300px]">
                        <LineChart data={teamData.evolution}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                          <XAxis dataKey="periodo" />
                          <YAxis domain={[0, 10]} />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <ChartLegend content={<ChartLegendContent />} />
                          <Line
                            type="monotone"
                            dataKey="perf"
                            name="Performance"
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
                      <CardTitle>Média de Potencial</CardTitle>
                      <CardDescription>
                        Média de potencial da equipe por período (Diário)
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartContainer config={chartConfigPot} className="h-[300px]">
                        <LineChart data={teamData.evolution}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                          <XAxis dataKey="periodo" />
                          <YAxis domain={[0, 10]} />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <ChartLegend content={<ChartLegendContent />} />
                          <Line
                            type="monotone"
                            dataKey="pot"
                            name="Potencial"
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
            ) : (
              <Card className="flex flex-col items-center justify-center p-8 mt-6 text-center bg-slate-50 dark:bg-slate-900/50">
                <CardTitle className="text-lg mb-2">Sem histórico consolidado</CardTitle>
                <CardDescription>
                  Ainda não existem avaliações concluídas para exibir a evolução histórica da
                  equipe.
                </CardDescription>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
