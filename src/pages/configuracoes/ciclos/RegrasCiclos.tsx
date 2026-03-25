import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Plus,
  Pencil,
  Loader2,
  Trash2,
  Filter,
  Layers,
  GripVertical,
  CheckSquare,
  Clock,
  Network,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'

interface CicloDisponivel {
  id: string
  nome: string
  dias: number
}

interface OrdemExecucaoItem {
  ciclo_id: string
  nome: string
  dias: number
}

interface Rule {
  id: string
  nome: string
  descricao: string | null
  status: 'Ativo' | 'Inativo'
  tipo_estrutura: string
  ciclos_ids: string[]
  ordem_execucao: OrdemExecucaoItem[]
  dias: number
}

export default function RegrasCiclos() {
  const { toast } = useToast()
  const [rules, setRules] = useState<Rule[]>([])
  const [ciclosDisponiveis, setCiclosDisponiveis] = useState<CicloDisponivel[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [editing, setEditing] = useState<Rule | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('Todos')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)

    // Fetch Regras
    const { data: rulesData, error: rulesError } = await supabase
      .from('regras_ciclos')
      .select('*')
      .order('data_criacao', { ascending: false })

    if (rulesError) {
      console.error('Error fetching regras:', rulesError)
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar as regras.',
        variant: 'destructive',
      })
    } else if (rulesData) {
      const formattedRules: Rule[] = rulesData.map((r) => ({
        id: r.id,
        nome: r.nome,
        descricao: r.descricao,
        status: r.status as 'Ativo' | 'Inativo',
        tipo_estrutura: r.tipo_estrutura || 'Sequencial',
        ciclos_ids: (r.ciclos_ids as string[]) || [],
        ordem_execucao: (r.ordem_execucao as OrdemExecucaoItem[]) || [],
        dias: r.dias,
      }))
      setRules(formattedRules)
    }

    // Fetch Ciclos Independentes para o multi-select
    const { data: ciclosData } = await supabase
      .from('ciclos_avaliacao')
      .select('id, nome, dias')
      .eq('status', 'Ativo')
      .order('nome')

    if (ciclosData) {
      setCiclosDisponiveis(ciclosData)
    }

    setLoading(false)
  }, [toast])

  useEffect(() => {
    fetchData()

    const subscription = supabase
      .channel('regras_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'regras_ciclos' }, fetchData)
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [fetchData])

  const filteredRules = useMemo(() => {
    return rules.filter((r) => filterStatus === 'Todos' || r.status === filterStatus)
  }, [rules, filterStatus])

  const handleNew = () => {
    setEditing({
      id: '',
      nome: '',
      descricao: '',
      status: 'Ativo',
      tipo_estrutura: 'Sequencial',
      ciclos_ids: [],
      ordem_execucao: [],
      dias: 0,
    })
  }

  const toggleCycle = (ciclo: CicloDisponivel, checked: boolean) => {
    if (!editing) return

    if (checked) {
      setEditing({
        ...editing,
        ciclos_ids: [...editing.ciclos_ids, ciclo.id],
        ordem_execucao: [
          ...editing.ordem_execucao,
          { ciclo_id: ciclo.id, nome: ciclo.nome, dias: ciclo.dias },
        ],
      })
    } else {
      setEditing({
        ...editing,
        ciclos_ids: editing.ciclos_ids.filter((id) => id !== ciclo.id),
        ordem_execucao: editing.ordem_execucao.filter((item) => item.ciclo_id !== ciclo.id),
      })
    }
  }

  const moveItem = (dragIndex: number, hoverIndex: number) => {
    if (!editing) return
    const newOrder = [...editing.ordem_execucao]
    const draggedItem = newOrder[dragIndex]
    newOrder.splice(dragIndex, 1)
    newOrder.splice(hoverIndex, 0, draggedItem)
    setEditing({ ...editing, ordem_execucao: newOrder })
  }

  const handleSave = async () => {
    if (!editing) return
    if (!editing.nome.trim()) {
      return toast({
        title: 'Nome obrigatório',
        description: 'Preencha o nome da regra.',
        variant: 'destructive',
      })
    }
    if (editing.ciclos_ids.length === 0) {
      return toast({
        title: 'Ciclos obrigatórios',
        description: 'Selecione ao menos um ciclo para compor a regra.',
        variant: 'destructive',
      })
    }

    setSaving(true)
    try {
      // Calcular total de dias baseado na estrutura
      let totalDias = 0
      if (editing.tipo_estrutura === 'Sequencial' || editing.tipo_estrutura === 'Híbrido') {
        totalDias = editing.ordem_execucao.reduce((acc, curr) => acc + curr.dias, 0)
      } else if (editing.tipo_estrutura === 'Paralelo') {
        totalDias = Math.max(...editing.ordem_execucao.map((c) => c.dias), 0)
      }

      const payload = {
        nome: editing.nome,
        descricao: editing.descricao,
        status: editing.status,
        tipo_estrutura: editing.tipo_estrutura,
        ciclos_ids: editing.ciclos_ids,
        ordem_execucao: editing.ordem_execucao,
        dias: totalDias || 30, // Fallback safety
      }

      if (editing.id) {
        const { error } = await supabase.from('regras_ciclos').update(payload).eq('id', editing.id)
        if (error) throw error
        toast({
          title: 'Regra atualizada',
          description: 'A regra foi salva com sucesso no banco de dados.',
        })
      } else {
        const { error } = await supabase.from('regras_ciclos').insert([payload])
        if (error) throw error
        toast({ title: 'Regra criada', description: 'A nova regra foi inserida no sistema.' })
      }
      setEditing(null)
      fetchData()
    } catch (e: any) {
      toast({ title: 'Erro ao salvar', description: e.message, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingId) return
    try {
      const { error } = await supabase.from('regras_ciclos').delete().eq('id', deletingId)
      if (error) throw error
      toast({ title: 'Regra removida', description: 'A regra foi excluída permanentemente.' })
      setDeleteOpen(false)
      fetchData()
    } catch (e: any) {
      toast({ title: 'Erro ao remover', description: e.message, variant: 'destructive' })
    }
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle className="text-xl text-[#ea5543]">Regras de Avaliação</CardTitle>
          <CardDescription>
            Crie fluxos complexos combinando múltiplos ciclos independentes.
          </CardDescription>
        </div>
        <Button
          onClick={handleNew}
          className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 mr-2" /> Nova Regra
        </Button>
      </CardHeader>
      <CardContent className="px-0 md:px-6 space-y-4">
        <div className="flex items-center gap-2 w-full sm:w-[200px] px-4 md:px-0">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="focus:ring-[#ea5543]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Status</SelectItem>
              <SelectItem value="Ativo">Ativos</SelectItem>
              <SelectItem value="Inativo">Inativos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[900px]">
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead>Nome da Regra</TableHead>
                <TableHead>Estrutura</TableHead>
                <TableHead>Ciclos Atribuídos</TableHead>
                <TableHead>Duração Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-[#ea5543] mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filteredRules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhuma regra encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRules.map((r) => (
                  <TableRow key={r.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span className="text-foreground">{r.nome}</span>
                        {r.descricao && (
                          <span
                            className="text-xs text-muted-foreground line-clamp-1 max-w-[200px]"
                            title={r.descricao}
                          >
                            {r.descricao}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Network className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-sm">{r.tipo_estrutura}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-normal">
                        <Layers className="h-3 w-3 mr-1" />
                        {r.ciclos_ids.length} ciclo(s)
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-foreground font-medium">
                        <Clock className="w-4 h-4 text-[#ea5543]" />
                        {r.dias} dias
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          r.status === 'Ativo'
                            ? 'text-[#ea5543] border-[#ea5543]/20 bg-[#f9c3ad]/20'
                            : 'text-muted-foreground bg-muted/50 border-transparent'
                        }
                      >
                        {r.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditing(r)}
                        className="text-[#ea5543] hover:text-[#ee725f] hover:bg-[#f9c3ad]/20"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDeletingId(r.id)
                          setDeleteOpen(true)
                        }}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-[700px] w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-[#ea5543] text-xl">
              {editing?.id ? 'Editar Regra de Avaliação' : 'Nova Regra de Avaliação'}
            </DialogTitle>
            <DialogDescription>
              Orquestre múltiplos ciclos independentes em uma jornada unificada.
            </DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="grid gap-5 py-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-2">
                  <Label>
                    Nome da Regra <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={editing.nome}
                    onChange={(e) => setEditing({ ...editing, nome: e.target.value })}
                    className="focus-visible:ring-[#ea5543]"
                    placeholder="Ex: Jornada de Onboarding 30-90"
                  />
                </div>
                <div className="space-y-2">
                  <Label>
                    Tipo de Estrutura <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={editing.tipo_estrutura}
                    onValueChange={(v: any) => setEditing({ ...editing, tipo_estrutura: v })}
                  >
                    <SelectTrigger className="focus:ring-[#ea5543]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sequencial">Sequencial</SelectItem>
                      <SelectItem value="Paralelo">Paralelo</SelectItem>
                      <SelectItem value="Híbrido">Híbrido</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>
                    Status <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={editing.status}
                    onValueChange={(v: any) => setEditing({ ...editing, status: v })}
                  >
                    <SelectTrigger className="focus:ring-[#ea5543]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ativo">Ativo</SelectItem>
                      <SelectItem value="Inativo">Inativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <Label>Descrição (Opcional)</Label>
                  <Textarea
                    value={editing.descricao || ''}
                    onChange={(e) => setEditing({ ...editing, descricao: e.target.value })}
                    className="focus-visible:ring-[#ea5543] resize-none"
                    rows={2}
                    placeholder="Detalhes sobre a aplicação desta regra..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2 pt-4 border-t">
                {/* Seleção de Ciclos */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-base">Ciclos Disponíveis</Label>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Selecione os ciclos que farão parte desta regra.
                  </p>
                  <ScrollArea className="h-[220px] w-full border rounded-md p-3">
                    <div className="space-y-3 pr-4">
                      {ciclosDisponiveis.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center mt-4">
                          Nenhum ciclo ativo encontrado.
                        </p>
                      ) : (
                        ciclosDisponiveis.map((ciclo) => {
                          const isSelected = editing.ciclos_ids.includes(ciclo.id)
                          return (
                            <div key={ciclo.id} className="flex items-start space-x-3">
                              <Checkbox
                                id={`cycle-${ciclo.id}`}
                                checked={isSelected}
                                onCheckedChange={(checked) =>
                                  toggleCycle(ciclo, checked as boolean)
                                }
                                className="mt-1 data-[state=checked]:bg-[#ea5543] data-[state=checked]:border-[#ea5543]"
                              />
                              <div className="grid gap-1.5 leading-none">
                                <label
                                  htmlFor={`cycle-${ciclo.id}`}
                                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                >
                                  {ciclo.nome}
                                </label>
                                <p className="text-xs text-muted-foreground">
                                  Duração: {ciclo.dias} dias
                                </p>
                              </div>
                            </div>
                          )
                        })
                      )}
                    </div>
                  </ScrollArea>
                </div>

                {/* Ordem de Execução */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-base">Ordem de Execução</Label>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Arraste os itens para definir a sequência cronológica.
                  </p>
                  <ScrollArea className="h-[220px] w-full border rounded-md p-3 bg-muted/10">
                    <div className="space-y-2 pr-4">
                      {editing.ordem_execucao.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center mt-4 italic">
                          Selecione ciclos ao lado para ordená-los.
                        </p>
                      ) : (
                        editing.ordem_execucao.map((item, index) => (
                          <div
                            key={item.ciclo_id}
                            draggable
                            onDragStart={(e) =>
                              e.dataTransfer.setData('text/plain', index.toString())
                            }
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault()
                              const dragIndexStr = e.dataTransfer.getData('text/plain')
                              if (dragIndexStr !== '') {
                                moveItem(parseInt(dragIndexStr, 10), index)
                              }
                            }}
                            className="flex items-center gap-3 p-2.5 bg-background border rounded-md cursor-grab active:cursor-grabbing hover:border-[#f9c3ad] transition-colors shadow-sm"
                          >
                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                            <div className="flex items-center justify-center h-5 w-5 rounded-full bg-[#f9c3ad]/30 text-[#ea5543] text-xs font-bold">
                              {index + 1}
                            </div>
                            <span className="text-sm flex-1 truncate font-medium">{item.nome}</span>
                            <Badge variant="secondary" className="text-[10px] shrink-0">
                              {item.dias}d
                            </Badge>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || (editing && editing.ciclos_ids.length === 0)}
              className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Salvar Regra
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Regra Estrutural?</AlertDialogTitle>
            <AlertDialogDescription>
              A exclusão desta regra afetará os futuros agendamentos dos colaboradores que a
              utilizam. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Remover Regra
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
