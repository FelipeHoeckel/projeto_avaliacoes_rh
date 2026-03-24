import { useEffect, useState, useMemo } from 'react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
import { BellRing, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Avaliacoes() {
  const { toast } = useToast()
  const { profile } = useAuth()
  const [avaliacoes, setAvaliacoes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [dimensoes, setDimensoes] = useState<any[]>([])
  const [criterios, setCriterios] = useState<any[]>([])

  const [myColabId, setMyColabId] = useState<string | null>(null)
  const [filters, setFilters] = useState({ colaborador: 'all', gestor: 'all', ciclo: 'all' })
  const [selectedAvaliacao, setSelectedAvaliacao] = useState<any>(null)
  const [notas, setNotas] = useState<Record<string, { nota: number; observacao: string }>>({})
  const [isReadOnly, setIsReadOnly] = useState(false)

  useEffect(() => {
    if (profile) {
      fetchData()
    }
  }, [profile])

  const fetchData = async () => {
    if (!profile) return
    setLoading(true)
    try {
      // Find logged in colab ID
      const { data: myColab } = await supabase
        .from('colaboradores')
        .select('id')
        .eq('email', profile.email)
        .maybeSingle()

      const currentColabId = myColab?.id || null
      setMyColabId(currentColabId)

      const { data: cols } = await supabase
        .from('colaboradores')
        .select('id, nome, eh_gestor')
        .order('nome')
      if (cols) setColaboradores(cols)

      let avQuery = supabase
        .from('avaliacoes')
        .select(`
          *,
          colaborador:colaborador_id(id, nome),
          gestor:gestor_id(id, nome)
        `)
        .order('created_at', { ascending: false })

      // Apply granular permissions at fetch level
      if (profile.role !== 'Admin' && profile.role !== 'RH') {
        if (currentColabId) {
          avQuery = avQuery.or(`colaborador_id.eq.${currentColabId},gestor_id.eq.${currentColabId}`)
        } else {
          avQuery = avQuery.eq('id', '00000000-0000-0000-0000-000000000000') // Empty result fallback
        }
      }

      const { data: avs } = await avQuery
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

  const openEvaluation = async (avaliacao: any) => {
    const canEdit =
      profile?.role === 'Admin' || profile?.role === 'RH' || avaliacao.gestor_id === myColabId
    setIsReadOnly(!canEdit)
    setSelectedAvaliacao(avaliacao)
    setNotas({})

    const { data: existingNotas } = await supabase
      .from('notas_avaliacao')
      .select('*')
      .eq('avaliacao_id', avaliacao.id)

    if (existingNotas) {
      const notasMap: Record<string, { nota: number; observacao: string }> = {}
      existingNotas.forEach((n) => {
        notasMap[n.criterio_id] = { nota: n.nota, observacao: n.observacao || '' }
      })
      setNotas(notasMap)
    }
  }

  const handleSaveEvaluation = async () => {
    if (!selectedAvaliacao || isReadOnly) return

    try {
      const requiredCriteria = criterios.filter((c) =>
        dimensoes.some((d) => d.id === c.dimensao_id),
      )

      let allFilled = true
      const upsertPromises = requiredCriteria.map(async (c) => {
        const entry = notas[c.id]
        if (!entry?.nota) {
          allFilled = false
          return Promise.resolve()
        }

        return supabase.from('notas_avaliacao').upsert(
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

      const newStatus = allFilled ? 'Concluído' : 'Atrasado'
      await supabase.from('avaliacoes').update({ status: newStatus }).eq('id', selectedAvaliacao.id)

      toast({
        title: 'Avaliação salva com sucesso!',
        description: allFilled
          ? 'Avaliação marcada como Concluída.'
          : 'Avaliação salva como pendente/atrasada.',
        className: 'bg-[#2ecc71] text-white border-none',
      })

      setSelectedAvaliacao(null)
      fetchData()
    } catch (error) {
      toast({ title: 'Erro ao salvar', variant: 'destructive' })
    }
  }

  const handleUnauthorizedEdit = (e?: React.MouseEvent) => {
    if (e) e.preventDefault()
    if (isReadOnly) {
      toast({
        description: 'Você não tem permissão para editar esta avaliação.',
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

  const filteredAvaliacoes = avaliacoes.filter((av) => {
    if (filters.colaborador !== 'all' && av.colaborador_id !== filters.colaborador) return false
    if (filters.gestor !== 'all' && av.gestor_id !== filters.gestor) return false
    if (filters.ciclo !== 'all' && av.ciclo !== filters.ciclo) return false
    return true
  })

  const pendingEvals = useMemo(() => {
    return avaliacoes.filter((av) => av.colaborador_id === myColabId && av.status !== 'Concluído')
  }, [avaliacoes, myColabId])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Gestão de Avaliações</h1>
      </div>

      {pendingEvals.length > 0 && (
        <Alert className="bg-[#f9c3ad]/20 border-[#ea5543] text-[#ea5543]">
          <BellRing className="h-4 w-4 stroke-[#ea5543]" />
          <AlertTitle>Avaliação Pendente</AlertTitle>
          <AlertDescription>
            Você possui {pendingEvals.length} avaliação(ões) pendentes de ciência. Acesse através do
            botão "Visualizar".
          </AlertDescription>
        </Alert>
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
              <SelectItem value="30 dias">30 dias</SelectItem>
              <SelectItem value="90 dias">90 dias</SelectItem>
              <SelectItem value="365 dias">365 dias</SelectItem>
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
                <TableHead>Data Limite</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    Carregando avaliações...
                  </TableCell>
                </TableRow>
              ) : filteredAvaliacoes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhuma avaliação encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAvaliacoes.map((av) => {
                  const canEditAv =
                    profile?.role === 'Admin' ||
                    profile?.role === 'RH' ||
                    av.gestor_id === myColabId
                  return (
                    <TableRow key={av.id}>
                      <TableCell className="font-medium">{av.colaborador?.nome || 'N/A'}</TableCell>
                      <TableCell>{av.gestor?.nome || 'Sem Gestor'}</TableCell>
                      <TableCell>{av.ciclo}</TableCell>
                      <TableCell>{new Date(av.data_limite).toLocaleDateString('pt-BR')}</TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            'px-2 py-1',
                            av.status === 'Concluído'
                              ? 'bg-[#2ecc71]'
                              : av.status === 'Atrasado' || new Date(av.data_limite) < new Date()
                                ? 'bg-[#ea5543]'
                                : 'bg-[#ee725f]',
                          )}
                        >
                          {av.status === 'Pendente' && new Date(av.data_limite) < new Date()
                            ? 'Atrasado'
                            : av.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEvaluation(av)}
                          className={cn(
                            'border-[#ea5543] hover:bg-[#f9c3ad]',
                            canEditAv
                              ? 'text-[#ea5543]'
                              : 'text-muted-foreground border-muted-foreground hover:bg-muted',
                          )}
                        >
                          {canEditAv ? 'Visualizar/Editar' : 'Visualizar'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedAvaliacao} onOpenChange={(o) => !o && setSelectedAvaliacao(null)}>
        <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-2xl text-[#ea5543] flex items-center justify-between">
              <span>
                Avaliação: {selectedAvaliacao?.colaborador?.nome} ({selectedAvaliacao?.ciclo})
              </span>
              {isReadOnly && (
                <Badge
                  variant="outline"
                  className="text-muted-foreground border-muted-foreground ml-4"
                >
                  Modo Leitura
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              {isReadOnly
                ? 'Você está visualizando esta avaliação. Apenas o gestor responsável pode editá-la.'
                : 'Preencha as notas de 1 a 10 e adicione justificativas. A bolinha mudará de cor automaticamente.'}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-8 pb-8">
              {dimensoes.map((dim) => {
                const crits = criterios.filter((c) => c.dimensao_id === dim.id)
                if (crits.length === 0) return null
                return (
                  <div key={dim.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                    <div className="mb-4">
                      <h3 className="text-xl font-bold text-slate-800">
                        {dim.nome}{' '}
                        <span className="text-sm font-normal text-slate-500 bg-white px-2 py-1 rounded-md border ml-2">
                          Peso: {dim.peso}
                        </span>
                      </h3>
                      {dim.descricao && (
                        <p className="text-sm text-slate-600 mt-1">{dim.descricao}</p>
                      )}
                    </div>

                    <div className="space-y-4">
                      {crits.map((crit) => (
                        <div
                          key={crit.id}
                          className="bg-white p-4 rounded-lg shadow-sm border border-slate-100 flex flex-col gap-3 transition-all hover:border-[#f9c3ad]"
                        >
                          <div className="flex justify-between items-start gap-6">
                            <div className="flex-1">
                              <h4 className="font-semibold text-slate-800">{crit.titulo}</h4>
                              {crit.descricao && (
                                <p className="text-sm text-slate-500 mt-1">{crit.descricao}</p>
                              )}
                            </div>

                            {isReadOnly ? (
                              <button
                                onClick={handleUnauthorizedEdit}
                                className={cn(
                                  'w-12 h-12 rounded-full border-2 font-bold text-xl transition-all shadow-sm flex-shrink-0 flex items-center justify-center cursor-not-allowed opacity-80',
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
                                      'w-12 h-12 rounded-full border-2 font-bold text-xl transition-all shadow-sm flex-shrink-0 flex items-center justify-center hover:scale-105',
                                      getBubbleColor(notas[crit.id]?.nota),
                                    )}
                                  >
                                    {notas[crit.id]?.nota || '-'}
                                  </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[300px] p-4 bg-white rounded-xl shadow-xl border-slate-200">
                                  <p className="text-sm text-center font-medium mb-3 text-slate-600">
                                    Selecione uma nota (1-10)
                                  </p>
                                  <div className="flex flex-wrap gap-2 justify-center">
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                                      <button
                                        key={n}
                                        onClick={() => updateNota(crit.id, n)}
                                        className={cn(
                                          'w-10 h-10 rounded-full font-bold text-sm transition-transform hover:scale-110',
                                          getBubbleColor(n),
                                          notas[crit.id]?.nota === n
                                            ? 'ring-4 ring-offset-2 ring-slate-300 scale-110'
                                            : '',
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

                          <div onClick={isReadOnly ? handleUnauthorizedEdit : undefined}>
                            <Textarea
                              readOnly={isReadOnly}
                              placeholder={
                                isReadOnly
                                  ? 'Nenhuma observação registrada.'
                                  : 'Adicione observações ou justificativas para esta nota...'
                              }
                              value={notas[crit.id]?.observacao || ''}
                              onChange={(e) => updateObs(crit.id, e.target.value)}
                              className={cn(
                                'resize-none min-h-[80px] bg-slate-50 focus:bg-white',
                                isReadOnly &&
                                  'cursor-not-allowed opacity-80 focus:ring-0 focus:border-slate-200',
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
          </ScrollArea>

          <DialogFooter className="pt-4 border-t mt-auto">
            <Button variant="outline" onClick={() => setSelectedAvaliacao(null)}>
              {isReadOnly ? 'Fechar' : 'Cancelar'}
            </Button>
            {!isReadOnly && (
              <Button
                onClick={handleSaveEvaluation}
                className="bg-[#ea5543] hover:bg-[#ee725f] text-white px-8"
              >
                Salvar Avaliação
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
