import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Plus,
  Pencil,
  Loader2,
  Trash2,
  Filter,
  Clock,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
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
import type { Database } from '@/lib/supabase/types'

type Ciclo = Database['public']['Tables']['ciclos_avaliacao']['Row'] & { descricao?: string | null }

import { useAuth } from '@/hooks/use-auth'

export default function GerenciarCiclos() {
  const { toast } = useToast()
  const { profile, permissionDetails } = useAuth()
  const canEdit = profile?.role === 'Admin' || permissionDetails['ciclos']?.editar === true

  const [ciclos, setCiclos] = useState<Ciclo[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [editing, setEditing] = useState<Partial<Ciclo>>({})
  const [isEditingOpen, setIsEditingOpen] = useState(false)

  const [filterStatus, setFilterStatus] = useState<string>('Todos')
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Ciclo
    direction: 'asc' | 'desc'
  } | null>(null)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('ciclos_avaliacao')
      .select('*')
      .order('data_criacao', { ascending: false })

    if (error) {
      console.error('Error fetching ciclos:', error)
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os ciclos.',
        variant: 'destructive',
      })
    } else if (data) {
      setCiclos(data)
    }
    setLoading(false)
  }, [toast])

  useEffect(() => {
    fetchData()

    const subscription = supabase
      .channel('ciclos_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ciclos_avaliacao' },
        fetchData,
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [fetchData])

  const filteredAndSortedCiclos = useMemo(() => {
    let result = ciclos.filter((c) => {
      return filterStatus === 'Todos' || c.status === filterStatus
    })

    if (sortConfig) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key] ?? ''
        const bVal = b[sortConfig.key] ?? ''
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
      })
    }

    return result
  }, [ciclos, filterStatus, sortConfig])

  const handleNew = () => {
    setEditing({ nome: '', tipo: '', dias: 30, status: 'Ativo', descricao: '' })
    setIsEditingOpen(true)
  }

  const handleEdit = (c: Ciclo) => {
    setEditing(c)
    setIsEditingOpen(true)
  }

  const requestSort = (key: keyof Ciclo) => {
    let direction: 'asc' | 'desc' = 'asc'
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc'
    }
    setSortConfig({ key, direction })
  }

  const getSortIcon = (key: keyof Ciclo) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown className="w-3 h-3 text-muted-foreground ml-1" />
    }
    if (sortConfig.direction === 'asc') {
      return <ArrowUp className="w-3 h-3 text-[#ea5543] ml-1" />
    }
    return <ArrowDown className="w-3 h-3 text-[#ea5543] ml-1" />
  }

  const handleSave = async () => {
    if (!editing.nome?.trim() || !editing.tipo || !editing.dias || editing.dias <= 0) {
      return toast({
        title: 'Campos inválidos',
        description: 'Preencha o nome, tipo e informe uma duração maior que 0.',
        variant: 'destructive',
      })
    }

    if (editing.tipo === 'Recorrente' && editing.status === 'Ativo') {
      const hasActiveRecorrente = ciclos.some(
        (c) => c.tipo === 'Recorrente' && c.status === 'Ativo' && c.id !== editing.id,
      )
      if (hasActiveRecorrente) {
        return toast({
          title: 'Ação não permitida',
          description:
            'Apenas um ciclo recorrente pode estar ativo. Desative o ciclo recorrente atual antes de ativar outro.',
          variant: 'destructive',
        })
      }
    }

    setSaving(true)
    try {
      const payload: any = {
        nome: editing.nome,
        tipo: editing.tipo,
        dias: editing.dias,
        status: editing.status || 'Ativo',
        descricao: editing.descricao || null,
      }

      if (editing.id) {
        const { error } = await supabase
          .from('ciclos_avaliacao')
          .update(payload)
          .eq('id', editing.id)
        if (error) throw error

        if (payload.tipo === 'Recorrente') {
          try {
            await supabase.functions.invoke('recalculate-recurrent-evaluations', {
              body: { record: { ...payload, id: editing.id } },
            })
          } catch (invokeErr) {
            console.error('Falha ao forçar recálculo:', invokeErr)
          }
        }

        toast({
          title: 'Ciclo atualizado',
          description: 'O ciclo foi atualizado com sucesso e o cronograma sincronizado.',
        })
      } else {
        const { error } = await supabase.from('ciclos_avaliacao').insert([payload])
        if (error) throw error
        toast({ title: 'Ciclo criado', description: 'O novo ciclo foi criado com sucesso.' })
      }
      setIsEditingOpen(false)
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
      const { error } = await supabase.from('ciclos_avaliacao').delete().eq('id', deletingId)
      if (error) throw error
      toast({ title: 'Ciclo removido', description: 'O ciclo foi deletado com sucesso.' })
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
          <CardTitle className="text-xl text-[#ea5543]">Ciclos de Avaliação</CardTitle>
          <CardDescription>
            Crie blocos de avaliação isolados para compor suas regras e fluxos.
          </CardDescription>
        </div>
        {canEdit && (
          <Button
            onClick={handleNew}
            className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-2" /> Novo Ciclo
          </Button>
        )}
      </CardHeader>
      <CardContent className="px-0 md:px-6 space-y-4">
        <div className="flex items-center gap-3 px-4 md:px-0">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="focus:ring-[#ea5543] w-full sm:w-[200px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os Status</SelectItem>
                <SelectItem value="Ativo">Ativos</SelectItem>
                <SelectItem value="Inativo">Inativos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[800px]">
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => requestSort('nome')}
                >
                  <div className="flex items-center">Nome {getSortIcon('nome')}</div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => requestSort('tipo')}
                >
                  <div className="flex items-center">Tipo {getSortIcon('tipo')}</div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => requestSort('dias')}
                >
                  <div className="flex items-center">Duração (dias) {getSortIcon('dias')}</div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => requestSort('status')}
                >
                  <div className="flex items-center">Status {getSortIcon('status')}</div>
                </TableHead>
                {canEdit && <TableHead className="text-right">Ações</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={canEdit ? 5 : 4} className="text-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-[#ea5543] mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filteredAndSortedCiclos.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canEdit ? 5 : 4}
                    className="text-center py-8 text-muted-foreground"
                  >
                    Nenhum ciclo encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAndSortedCiclos.map((c) => (
                  <TableRow key={c.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell>
                      <span className="font-medium text-foreground">{c.nome}</span>
                    </TableCell>
                    <TableCell>
                      {c.tipo === 'Experiência' ? (
                        <Badge className="bg-[#ee725f] hover:bg-[#ee725f]/90 text-white border-none">
                          Experiência
                        </Badge>
                      ) : c.tipo === 'Recorrente' ? (
                        <Badge className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white border-none">
                          Recorrente
                        </Badge>
                      ) : (
                        <Badge variant="outline">{c.tipo || '-'}</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-foreground font-medium whitespace-nowrap">
                        <Clock className="w-4 h-4 text-[#ea5543]" />
                        {c.dias} dias
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          c.status === 'Ativo'
                            ? 'text-[#ea5543] border-[#ea5543]/20 bg-[#f9c3ad]/20'
                            : 'text-muted-foreground bg-muted/50 border-transparent'
                        }
                      >
                        {c.status}
                      </Badge>
                    </TableCell>
                    {canEdit && (
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(c)}
                          className="text-[#ea5543] hover:text-[#ee725f] hover:bg-[#f9c3ad]/20"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeletingId(c.id)
                            setDeleteOpen(true)
                          }}
                          className="text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={isEditingOpen} onOpenChange={setIsEditingOpen}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-[#ea5543]">
              {editing.id ? 'Editar Ciclo' : 'Novo Ciclo'}
            </DialogTitle>
            <DialogDescription>
              Configure os parâmetros base deste ciclo de avaliação.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>
                Nome do Ciclo <span className="text-destructive">*</span>
              </Label>
              <Input
                value={editing.nome || ''}
                onChange={(e) => setEditing({ ...editing, nome: e.target.value })}
                className="focus-visible:ring-[#ea5543]"
                placeholder="Ex: Ciclo Trimestral"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>
                  Tipo <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={editing.tipo || ''}
                  onValueChange={(val) => setEditing({ ...editing, tipo: val })}
                >
                  <SelectTrigger className="focus:ring-[#ea5543]">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Experiência">Experiência</SelectItem>
                    <SelectItem value="Recorrente">Recorrente</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>
                  Duração (Dias) <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="number"
                  min="1"
                  value={editing.dias || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      dias: e.target.value ? Number(e.target.value) : 0,
                    })
                  }
                  className="focus-visible:ring-[#ea5543]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Descrição (Opcional)</Label>
              <Textarea
                value={editing.descricao || ''}
                onChange={(e) => setEditing({ ...editing, descricao: e.target.value })}
                className="focus-visible:ring-[#ea5543] resize-none"
                rows={3}
                placeholder="Insira uma descrição para o ciclo..."
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
              <div className="space-y-0.5">
                <Label>Status</Label>
                <p className="text-sm text-muted-foreground">
                  {editing.status === 'Ativo' ? 'Ativo no sistema' : 'Inativo no sistema'}
                </p>
              </div>
              <Switch
                checked={editing.status === 'Ativo'}
                onCheckedChange={(c) => setEditing({ ...editing, status: c ? 'Ativo' : 'Inativo' })}
                className="data-[state=checked]:bg-[#ea5543]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditingOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Salvar Ciclo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Ciclo?</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja remover este ciclo? Esta ação não poderá ser desfeita.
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
