import { useState, useEffect, useCallback, useMemo } from 'react'
import { Plus, Pencil, Clock, Loader2, Trash2, Filter } from 'lucide-react'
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

interface Cycle {
  id: string
  nome: string
  tipo: string
  dias: number
  status: 'Ativo' | 'Inativo'
  descricao?: string | null
}

export default function CiclosIndependentes() {
  const { toast } = useToast()
  const [cycles, setCycles] = useState<Cycle[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<Cycle | null>(null)

  const [filterStatus, setFilterStatus] = useState<string>('Todos')

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchCycles = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('ciclos_avaliacao' as any)
      .select('*')
      .order('dias', { ascending: true })
    if (data && !error) {
      setCycles(data as Cycle[])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchCycles()
    const subscription = supabase
      .channel('ciclos_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ciclos_avaliacao' },
        fetchCycles,
      )
      .subscribe()
    return () => {
      subscription.unsubscribe()
    }
  }, [fetchCycles])

  const filteredCycles = useMemo(() => {
    return cycles.filter((c) => filterStatus === 'Todos' || c.status === filterStatus)
  }, [cycles, filterStatus])

  const handleNew = () => {
    setEditing({
      id: '',
      nome: '',
      tipo: 'Normal',
      dias: 30,
      status: 'Ativo',
      descricao: '',
    })
  }

  const handleSave = async () => {
    if (!editing) return
    if (!editing.nome.trim()) {
      return toast({
        title: 'Nome obrigatório',
        description: 'Por favor, informe o nome do ciclo.',
        variant: 'destructive',
      })
    }
    if (editing.dias <= 0) {
      return toast({
        title: 'Duração inválida',
        description: 'A duração em dias deve ser maior que zero.',
        variant: 'destructive',
      })
    }

    setSaving(true)
    try {
      if (editing.id) {
        const { error } = await supabase
          .from('ciclos_avaliacao' as any)
          .update({
            nome: editing.nome,
            tipo: editing.tipo,
            dias: editing.dias,
            status: editing.status,
            descricao: editing.descricao,
          })
          .eq('id', editing.id)
        if (error) throw error
        toast({ title: 'Ciclo atualizado', description: 'O ciclo foi salvo com sucesso.' })
      } else {
        const { error } = await supabase.from('ciclos_avaliacao' as any).insert([
          {
            nome: editing.nome,
            tipo: editing.tipo,
            dias: editing.dias,
            status: editing.status,
            descricao: editing.descricao,
          },
        ])
        if (error) throw error
        toast({ title: 'Ciclo criado', description: 'O novo ciclo foi criado com sucesso.' })
      }
      setEditing(null)
      fetchCycles()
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
        .from('ciclos_avaliacao' as any)
        .delete()
        .eq('id', deletingId)
      if (error) throw error
      toast({ title: 'Ciclo removido', description: 'O ciclo foi excluído com sucesso.' })
      setDeleteOpen(false)
      fetchCycles()
    } catch (e: any) {
      toast({ title: 'Erro ao remover', description: e.message, variant: 'destructive' })
    }
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle className="text-xl text-[#ea5543]">Ciclos Independentes</CardTitle>
          <CardDescription>
            Gerencie os ciclos base com durações fixas que serão usados nas avaliações.
          </CardDescription>
        </div>
        <Button
          onClick={handleNew}
          className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 mr-2" /> Novo Ciclo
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
          <Table className="min-w-[700px]">
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Tempo (Dias)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Descrição</TableHead>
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
              ) : filteredCycles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhum ciclo encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCycles.map((c) => (
                  <TableRow key={c.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{c.nome}</TableCell>
                    <TableCell className="text-muted-foreground">{c.tipo}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-foreground font-medium">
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
                    <TableCell
                      className="text-muted-foreground text-sm max-w-[200px] truncate"
                      title={c.descricao || ''}
                    >
                      {c.descricao || '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditing(c)}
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
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle className="text-[#ea5543]">
              {editing?.id ? 'Editar Ciclo Independente' : 'Novo Ciclo Independente'}
            </DialogTitle>
            <DialogDescription>
              Ajuste a duração e a disponibilidade deste ciclo no sistema.
            </DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>
                  Nome do Ciclo <span className="text-destructive">*</span>
                </Label>
                <Input
                  value={editing.nome}
                  onChange={(e) => setEditing({ ...editing, nome: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  placeholder="Ex: Avaliação Semestral"
                />
              </div>

              <div className="space-y-2">
                <Label>
                  Tipo <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={editing.tipo}
                  onValueChange={(v) => setEditing({ ...editing, tipo: v })}
                >
                  <SelectTrigger className="focus:ring-[#ea5543]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Normal">Normal</SelectItem>
                    <SelectItem value="Início de Experiência">Início de Experiência</SelectItem>
                    <SelectItem value="Fim de Experiência">Fim de Experiência</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[#ea5543] font-semibold">
                    Tempo (Dias) <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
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
                      className="focus-visible:ring-[#ea5543] border-[#f9c3ad] pr-12"
                    />
                    <span className="absolute right-3 top-2.5 text-muted-foreground text-sm">
                      dias
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>
                    Status do Ciclo <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={editing.status}
                    onValueChange={(v: 'Ativo' | 'Inativo') =>
                      setEditing({ ...editing, status: v })
                    }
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

              <div className="space-y-2">
                <Label>Descrição (Opcional)</Label>
                <Textarea
                  value={editing.descricao || ''}
                  onChange={(e) => setEditing({ ...editing, descricao: e.target.value })}
                  className="focus-visible:ring-[#ea5543] resize-none"
                  placeholder="Detalhes adicionais sobre este ciclo..."
                  rows={3}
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
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja remover este ciclo de avaliação? Essa ação não pode ser desfeita e pode afetar
              avaliações futuras.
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
