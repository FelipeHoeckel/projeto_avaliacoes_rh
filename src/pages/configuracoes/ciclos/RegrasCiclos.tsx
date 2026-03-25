import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Plus,
  Pencil,
  Loader2,
  Trash2,
  Filter,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  X,
  PlayCircle,
  Layers,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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

interface Rule {
  id: string
  nome: string
  descricao: string | null
  tipo_estrutura: 'Sequencial' | 'Paralelo' | 'Híbrido'
  status: 'Ativo' | 'Inativo'
  ciclos_ids: string[]
  ordem_execucao: string[]
}

interface Cycle {
  id: string
  nome: string
  dias: number
  status: string
}

export default function RegrasCiclos() {
  const { toast } = useToast()
  const [rules, setRules] = useState<Rule[]>([])
  const [cycles, setCycles] = useState<Cycle[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [editing, setEditing] = useState<Rule | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('Todos')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)

    const { data: cyclesData } = await supabase
      .from('ciclos_avaliacao' as any)
      .select('id, nome, dias, status')
      .order('dias', { ascending: true })

    if (cyclesData) setCycles(cyclesData)

    const { data: rulesData } = await supabase
      .from('regras_ciclos' as any)
      .select('*')
      .order('data_criacao', { ascending: false })

    if (rulesData) setRules(rulesData)

    setLoading(false)
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filteredRules = useMemo(() => {
    return rules.filter((r) => filterStatus === 'Todos' || r.status === filterStatus)
  }, [rules, filterStatus])

  const handleNew = () => {
    setEditing({
      id: '',
      nome: '',
      descricao: '',
      tipo_estrutura: 'Sequencial',
      status: 'Ativo',
      ciclos_ids: [],
      ordem_execucao: [],
    })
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
        title: 'Ciclos vazios',
        description: 'Selecione pelo menos um ciclo para compor a regra.',
        variant: 'destructive',
      })
    }

    setSaving(true)
    try {
      const payload = {
        nome: editing.nome,
        descricao: editing.descricao,
        tipo_estrutura: editing.tipo_estrutura,
        status: editing.status,
        ciclos_ids: editing.ciclos_ids,
        ordem_execucao: editing.ordem_execucao,
      }

      if (editing.id) {
        const { error } = await supabase
          .from('regras_ciclos' as any)
          .update(payload)
          .eq('id', editing.id)
        if (error) throw error
        toast({ title: 'Regra atualizada', description: 'A regra foi salva com sucesso.' })
      } else {
        const { error } = await supabase.from('regras_ciclos' as any).insert([payload])
        if (error) throw error
        toast({ title: 'Regra criada', description: 'A nova regra foi criada.' })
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
      const { error } = await supabase
        .from('regras_ciclos' as any)
        .delete()
        .eq('id', deletingId)
      if (error) throw error
      toast({ title: 'Regra removida', description: 'A regra foi excluída.' })
      setDeleteOpen(false)
      fetchData()
    } catch (e: any) {
      toast({ title: 'Erro ao remover', description: e.message, variant: 'destructive' })
    }
  }

  const addCycle = (id: string) => {
    if (editing)
      setEditing({
        ...editing,
        ciclos_ids: [...editing.ciclos_ids, id],
        ordem_execucao: [...editing.ordem_execucao, id],
      })
  }

  const removeCycle = (id: string) => {
    if (editing)
      setEditing({
        ...editing,
        ciclos_ids: editing.ciclos_ids.filter((cid) => cid !== id),
        ordem_execucao: editing.ordem_execucao.filter((cid) => cid !== id),
      })
  }

  const moveUp = (index: number) => {
    if (!editing || index === 0) return
    const newArr = [...editing.ordem_execucao]
    const temp = newArr[index - 1]
    newArr[index - 1] = newArr[index]
    newArr[index] = temp
    setEditing({ ...editing, ordem_execucao: newArr, ciclos_ids: newArr })
  }

  const moveDown = (index: number) => {
    if (!editing || index === editing.ordem_execucao.length - 1) return
    const newArr = [...editing.ordem_execucao]
    const temp = newArr[index + 1]
    newArr[index + 1] = newArr[index]
    newArr[index] = temp
    setEditing({ ...editing, ordem_execucao: newArr, ciclos_ids: newArr })
  }

  const renderCyclesDisplay = (rule: Rule) => {
    const cycleList = rule.ordem_execucao?.length > 0 ? rule.ordem_execucao : rule.ciclos_ids
    if (!cycleList || cycleList.length === 0)
      return <span className="text-muted-foreground">-</span>

    return (
      <div className={`flex flex-wrap gap-2 items-center`}>
        {cycleList.map((id, idx) => {
          const c = cycles.find((cy) => cy.id === id)
          return (
            <div key={`${id}-${idx}`} className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={`bg-background font-normal ${!c ? 'border-destructive text-destructive' : 'border-[#ea5543]/30 text-foreground'}`}
              >
                {c ? c.nome : 'Ciclo Removido'}
              </Badge>
              {idx < cycleList.length - 1 &&
                (rule.tipo_estrutura === 'Sequencial' ? (
                  <ArrowRight className="w-3 h-3 text-muted-foreground" />
                ) : rule.tipo_estrutura === 'Paralelo' ? (
                  <Plus className="w-3 h-3 text-muted-foreground" />
                ) : (
                  <ArrowRight className="w-3 h-3 text-muted-foreground" />
                ))}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle className="text-xl text-[#ea5543]">Regras de Ciclos Híbridos</CardTitle>
          <CardDescription>
            Crie estratégias complexas combinando ciclos independentes em sequências ou paralelos.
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
          <Table className="min-w-[800px]">
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead>Nome da Regra</TableHead>
                <TableHead>Estrutura</TableHead>
                <TableHead className="w-[40%]">Composição de Ciclos</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-[#ea5543] mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filteredRules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Nenhuma regra híbrida encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRules.map((r) => (
                  <TableRow key={r.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span>{r.nome}</span>
                        {r.descricao && (
                          <span
                            className="text-xs text-muted-foreground line-clamp-1"
                            title={r.descricao}
                          >
                            {r.descricao}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          r.tipo_estrutura === 'Sequencial'
                            ? 'bg-[#ee725f]/10 text-[#ee725f]'
                            : r.tipo_estrutura === 'Paralelo'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-purple-100 text-purple-700'
                        }
                      >
                        {r.tipo_estrutura === 'Sequencial' ? (
                          <ArrowRight className="w-3 h-3 mr-1" />
                        ) : r.tipo_estrutura === 'Paralelo' ? (
                          <PlayCircle className="w-3 h-3 mr-1" />
                        ) : (
                          <Layers className="w-3 h-3 mr-1" />
                        )}
                        {r.tipo_estrutura}
                      </Badge>
                    </TableCell>
                    <TableCell>{renderCyclesDisplay(r)}</TableCell>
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
        <DialogContent className="max-w-[700px]">
          <DialogHeader>
            <DialogTitle className="text-[#ea5543]">
              {editing?.id ? 'Editar Regra de Ciclos' : 'Nova Regra de Ciclos'}
            </DialogTitle>
            <DialogDescription>
              Configure a ordem e a relação entre ciclos independentes.
            </DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="grid gap-5 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>
                    Nome da Regra <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={editing.nome}
                    onChange={(e) => setEditing({ ...editing, nome: e.target.value })}
                    className="focus-visible:ring-[#ea5543]"
                    placeholder="Ex: Trilha Completa 2026"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>
                      Estrutura <span className="text-destructive">*</span>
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
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                <div className="space-y-3">
                  <Label className="text-muted-foreground">Ciclos Disponíveis</Label>
                  <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-2">
                    {cycles
                      .filter((c) => !editing.ciclos_ids.includes(c.id))
                      .map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between p-2 bg-muted/40 border border-border rounded-md group hover:border-[#f9c3ad] transition-colors"
                        >
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{c.nome}</span>
                            <span className="text-xs text-muted-foreground">
                              {c.dias} dias • {c.status}
                            </span>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-muted-foreground group-hover:text-[#ea5543] group-hover:bg-[#ea5543]/10"
                            onClick={() => addCycle(c.id)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    {cycles.filter((c) => !editing.ciclos_ids.includes(c.id)).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4 border border-dashed rounded-md">
                        Todos os ciclos selecionados
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-[#ea5543]">
                      Ciclos Selecionados ({editing.ciclos_ids.length})
                    </Label>
                    {(editing.tipo_estrutura === 'Sequencial' ||
                      editing.tipo_estrutura === 'Híbrido') &&
                      editing.ciclos_ids.length > 1 && (
                        <span className="text-xs text-muted-foreground">A ordem importa</span>
                      )}
                  </div>
                  <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-2">
                    {editing.ordem_execucao.map((id, index) => {
                      const c = cycles.find((cy) => cy.id === id)
                      return (
                        <div key={`${id}-${index}`} className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 w-full">
                            <div className="flex-1 flex items-center justify-between p-2 bg-[#f9c3ad]/10 border border-[#ea5543]/30 rounded-md">
                              <span className="text-sm font-medium text-foreground">
                                {(editing.tipo_estrutura === 'Sequencial' ||
                                  editing.tipo_estrutura === 'Híbrido') && (
                                  <span className="text-[#ea5543] mr-1">{index + 1}.</span>
                                )}
                                {c?.nome || 'Ciclo Desconhecido'}
                              </span>
                              <div className="flex items-center gap-1">
                                {(editing.tipo_estrutura === 'Sequencial' ||
                                  editing.tipo_estrutura === 'Híbrido') && (
                                  <div className="flex flex-col gap-0">
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="h-4 w-4 hover:bg-transparent hover:text-[#ea5543]"
                                      disabled={index === 0}
                                      onClick={() => moveUp(index)}
                                    >
                                      <ArrowUp className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="h-4 w-4 hover:bg-transparent hover:text-[#ea5543]"
                                      disabled={index === editing.ordem_execucao.length - 1}
                                      onClick={() => moveDown(index)}
                                    >
                                      <ArrowDown className="h-3 w-3" />
                                    </Button>
                                  </div>
                                )}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 ml-1"
                                  onClick={() => removeCycle(id)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                          {(editing.tipo_estrutura === 'Sequencial' ||
                            editing.tipo_estrutura === 'Híbrido') &&
                            index < editing.ordem_execucao.length - 1 && (
                              <div className="flex justify-center">
                                <ArrowDown className="w-4 h-4 text-muted-foreground/50" />
                              </div>
                            )}
                        </div>
                      )
                    })}
                    {editing.ciclos_ids.length === 0 && (
                      <div className="flex items-center justify-center h-20 border border-dashed border-[#ea5543]/30 bg-[#ea5543]/5 rounded-md text-[#ea5543] text-sm">
                        Nenhum ciclo selecionado
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t">
                <Label>Descrição / Notas (Opcional)</Label>
                <Textarea
                  value={editing.descricao || ''}
                  onChange={(e) => setEditing({ ...editing, descricao: e.target.value })}
                  className="focus-visible:ring-[#ea5543] resize-none"
                  rows={2}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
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
            <AlertDialogTitle>Excluir Regra?</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja remover esta regra de ciclos híbridos? Essa ação não apaga os ciclos
              individuais, apenas a regra que os une.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
