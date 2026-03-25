import { useState, useMemo, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, ShieldAlert, UserIcon, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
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

interface Dimension {
  id: string
  nome: string
  descricao: string
  tipo: string
  tipo_dimensao: string
  peso: number
  ativo: boolean
}

export default function DimensoesTab() {
  const { toast } = useToast()
  const [dimensions, setDimensions] = useState<Dimension[]>([])
  const [filterType, setFilterType] = useState<string>('Todos')
  const [filterTipoDimensao, setFilterTipoDimensao] = useState<string>('Todos')
  const [filterStatus, setFilterStatus] = useState<string>('Todos')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteOpen, setDeleteDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    tipo: 'Funcionário',
    tipo_dimensao: 'Performance',
    peso: 0,
    ativo: true,
  })

  const fetchDimensions = useCallback(async () => {
    const { data, error } = await supabase.from('dimensoes_avaliacao').select('*').order('nome')
    if (data && !error) setDimensions(data as Dimension[])
  }, [])

  useEffect(() => {
    fetchDimensions()
    const subscription = supabase
      .channel('dimensoes_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'dimensoes_avaliacao' },
        fetchDimensions,
      )
      .subscribe()
    return () => {
      subscription.unsubscribe()
    }
  }, [fetchDimensions])

  const filteredDimensions = useMemo(() => {
    return dimensions.filter((d) => {
      const matchType = filterType === 'Todos' || d.tipo === filterType
      const matchTipoDimensao =
        filterTipoDimensao === 'Todos' || d.tipo_dimensao === filterTipoDimensao
      const matchStatus =
        filterStatus === 'Todos' || (filterStatus === 'Ativo' ? d.ativo : !d.ativo)
      return matchType && matchTipoDimensao && matchStatus
    })
  }, [dimensions, filterType, filterTipoDimensao, filterStatus])

  const handleEdit = (d: Dimension) => {
    setFormData({
      nome: d.nome,
      descricao: d.descricao || '',
      tipo: d.tipo,
      tipo_dimensao: d.tipo_dimensao || 'Performance',
      peso: d.peso,
      ativo: d.ativo,
    })
    setEditingId(d.id)
    setDialogOpen(true)
  }

  const handleNew = () => {
    setFormData({
      nome: '',
      descricao: '',
      tipo: 'Funcionário',
      tipo_dimensao: 'Performance',
      peso: 0,
      ativo: true,
    })
    setEditingId(null)
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.nome.trim() || !formData.descricao.trim()) {
      return toast({
        title: 'Campos Obrigatórios',
        description: 'Preencha o nome e a descrição.',
        variant: 'destructive',
      })
    }
    if (formData.peso < 0 || formData.peso > 100) {
      return toast({
        title: 'Peso Inválido',
        description: 'O peso deve ser entre 0 e 100.',
        variant: 'destructive',
      })
    }

    try {
      if (editingId) {
        await supabase.from('dimensoes_avaliacao').update(formData).eq('id', editingId)
        toast({ title: 'Sucesso', description: 'Dimensão atualizada com sucesso.' })
      } else {
        await supabase.from('dimensoes_avaliacao').insert([formData])
        toast({ title: 'Sucesso', description: 'Nova dimensão adicionada.' })
      }
      setDialogOpen(false)
      fetchDimensions()
    } catch (error) {
      toast({ title: 'Erro', description: 'Ocorreu um erro ao salvar.', variant: 'destructive' })
    }
  }

  const handleDelete = async () => {
    if (deletingId) {
      await supabase.from('dimensoes_avaliacao').delete().eq('id', deletingId)
      fetchDimensions()
      toast({ title: 'Removida', description: 'A dimensão foi deletada.' })
    }
    setDeleteDialogOpen(false)
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle className="text-xl">Dimensões de Avaliação</CardTitle>
          <CardDescription>Gerencie os critérios de avaliação salvos no sistema.</CardDescription>
        </div>
        <Button
          onClick={handleNew}
          className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 mr-2" /> Adicionar Dimensão
        </Button>
      </CardHeader>
      <CardContent className="space-y-4 px-0 md:px-6">
        <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 px-4 md:px-0">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="focus:ring-[#ea5543] w-full sm:w-[160px]">
                <SelectValue placeholder="Público" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Qualquer público</SelectItem>
                <SelectItem value="Funcionário">Funcionário</SelectItem>
                <SelectItem value="Gestor">Gestor</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-auto">
            <Select value={filterTipoDimensao} onValueChange={setFilterTipoDimensao}>
              <SelectTrigger className="focus:ring-[#ea5543] w-full sm:w-[180px]">
                <SelectValue placeholder="Tipo de Dimensão" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todas dimensões</SelectItem>
                <SelectItem value="Performance">Performance</SelectItem>
                <SelectItem value="Potencial">Potencial</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-auto">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="focus:ring-[#ea5543] w-full sm:w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos status</SelectItem>
                <SelectItem value="Ativo">Ativos</SelectItem>
                <SelectItem value="Inativo">Inativos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[800px]">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="w-[30%]">Descrição</TableHead>
                <TableHead>Público</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Peso %</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDimensions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Nenhuma dimensão encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                filteredDimensions.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.nome}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      <div className="line-clamp-2" title={d.descricao}>
                        {d.descricao}
                      </div>
                    </TableCell>
                    <TableCell>
                      {d.tipo === 'Gestor' ? (
                        <Badge className="bg-[#ee725f]/10 text-[#ee725f] hover:bg-[#ee725f]/20 border-none">
                          <ShieldAlert className="w-3 h-3 mr-1" /> Gestor
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none"
                        >
                          <UserIcon className="w-3 h-3 mr-1" /> Funcionário
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          d.tipo_dimensao === 'Performance'
                            ? 'border-[#ea5543]/50 text-[#ea5543] bg-[#ea5543]/5'
                            : 'border-[#ee725f]/50 text-[#ee725f] bg-[#ee725f]/5'
                        }
                      >
                        {d.tipo_dimensao || 'Performance'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{d.peso}%</span>
                        <div className="h-1.5 w-12 bg-secondary/20 rounded-full hidden lg:block overflow-hidden">
                          <div
                            className="h-full bg-[#ea5543] rounded-full"
                            style={{ width: `${d.peso}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          d.ativo
                            ? 'text-emerald-600 border-emerald-200 bg-emerald-50'
                            : 'text-muted-foreground'
                        }
                      >
                        {d.ativo ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(d)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDeletingId(d.id)
                          setDeleteDialogOpen(true)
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Editar Dimensão' : 'Nova Dimensão'}</DialogTitle>
            <DialogDescription>Configure os detalhes e o peso desta dimensão.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>
                Nome da Dimensão <span className="text-destructive">*</span>
              </Label>
              <Input
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: Comportamental"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>
                Descrição <span className="text-destructive">*</span>
              </Label>
              <Textarea
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Descreva a dimensão..."
                className="focus-visible:ring-[#ea5543] min-h-[80px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>
                  Público Avaliado <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.tipo}
                  onValueChange={(v) => setFormData({ ...formData, tipo: v })}
                >
                  <SelectTrigger className="focus:ring-[#ea5543]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Funcionário">Funcionário</SelectItem>
                    <SelectItem value="Gestor">Gestor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>
                  Tipo de Dimensão <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.tipo_dimensao}
                  onValueChange={(v) => setFormData({ ...formData, tipo_dimensao: v })}
                >
                  <SelectTrigger className="focus:ring-[#ea5543]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Performance">Performance</SelectItem>
                    <SelectItem value="Potencial">Potencial</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>
                Peso (%) <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.peso === 0 && !editingId ? '' : formData.peso}
                  onChange={(e) => setFormData({ ...formData, peso: Number(e.target.value) || 0 })}
                  className="focus-visible:ring-[#ea5543] pr-8"
                />
                <span className="absolute right-3 top-2.5 text-muted-foreground text-sm">%</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20 mt-2">
              <div className="space-y-0.5">
                <Label>Status da Dimensão</Label>
                <p className="text-sm text-muted-foreground">
                  {formData.ativo ? 'Ativa no sistema' : 'Inativa no sistema'}
                </p>
              </div>
              <Switch
                checked={formData.ativo}
                onCheckedChange={(c) => setFormData({ ...formData, ativo: c })}
                className="data-[state=checked]:bg-[#ea5543]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white">
              {editingId ? 'Salvar' : 'Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A dimensão será removida do sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Deletar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
