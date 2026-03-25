import { useState, useEffect, useCallback, useMemo } from 'react'
import { Plus, Pencil, Loader2, Trash2, Filter, Clock } from 'lucide-react'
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
  status: 'Ativo' | 'Inativo'
  dias: number
}

export default function RegrasCiclos() {
  const { toast } = useToast()
  const [rules, setRules] = useState<Rule[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [editing, setEditing] = useState<Rule | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('Todos')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)

    const { data: rulesData, error } = await supabase
      .from('regras_ciclos' as any)
      .select('*')
      .order('data_criacao', { ascending: false })

    if (error) {
      console.error('Error fetching regras:', error)
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar as regras.',
        variant: 'destructive',
      })
    } else if (rulesData) {
      setRules(rulesData)
    }

    setLoading(false)
  }, [toast])

  useEffect(() => {
    fetchData()

    // Realtime subscription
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
      dias: 30,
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
    if (editing.dias <= 0) {
      return toast({
        title: 'Dias inválidos',
        description: 'A regra deve ter pelo menos 1 dia.',
        variant: 'destructive',
      })
    }

    setSaving(true)
    try {
      const payload = {
        nome: editing.nome,
        descricao: editing.descricao,
        status: editing.status,
        dias: editing.dias,
      }

      if (editing.id) {
        const { error } = await supabase
          .from('regras_ciclos' as any)
          .update(payload)
          .eq('id', editing.id)
        if (error) throw error
        toast({
          title: 'Regra atualizada',
          description: 'A regra foi salva com sucesso no banco de dados.',
        })
      } else {
        const { error } = await supabase.from('regras_ciclos' as any).insert([payload])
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
      const { error } = await supabase
        .from('regras_ciclos' as any)
        .delete()
        .eq('id', deletingId)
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
            Defina os ciclos de avaliação que determinam a frequência de feedback.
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
                <TableHead>Dias</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-[#ea5543] mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filteredRules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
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
                            className="text-xs text-muted-foreground line-clamp-1"
                            title={r.descricao}
                          >
                            {r.descricao}
                          </span>
                        )}
                      </div>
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
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-[#ea5543]">
              {editing?.id ? 'Editar Regra de Avaliação' : 'Nova Regra de Avaliação'}
            </DialogTitle>
            <DialogDescription>
              Configure o tempo e a disponibilidade desta regra.
            </DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>
                  Nome da Regra <span className="text-destructive">*</span>
                </Label>
                <Input
                  value={editing.nome}
                  onChange={(e) => setEditing({ ...editing, nome: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  placeholder="Ex: Avaliação Trimestral"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>
                    Dias de Ciclo <span className="text-destructive">*</span>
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

              <div className="space-y-2">
                <Label>Descrição / Notas (Opcional)</Label>
                <Textarea
                  value={editing.descricao || ''}
                  onChange={(e) => setEditing({ ...editing, descricao: e.target.value })}
                  className="focus-visible:ring-[#ea5543] resize-none"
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
              Deseja remover esta regra? Isso pode afetar os colaboradores que a estão utilizando em
              seus históricos.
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
