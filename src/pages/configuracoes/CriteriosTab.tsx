import { useState } from 'react'
import { Plus, Pencil, Trash2, ShieldAlert, UserIcon, Filter } from 'lucide-react'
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

interface Criterion {
  id: string
  name: string
  description: string
  type: 'Funcionário' | 'Gestor'
  status: 'Ativo' | 'Inativo'
}
const mockData: Criterion[] = [
  {
    id: '1',
    name: 'Comunicação Interpessoal',
    description: 'Capacidade de se expressar com clareza e objetividade.',
    type: 'Funcionário',
    status: 'Ativo',
  },
  {
    id: '2',
    name: 'Visão Estratégica',
    description: 'Capacidade de alinhar as ações da equipe aos objetivos da empresa.',
    type: 'Gestor',
    status: 'Ativo',
  },
  {
    id: '3',
    name: 'Trabalho em Equipe',
    description: 'Nível de colaboração e sinergia com os pares no dia a dia.',
    type: 'Funcionário',
    status: 'Ativo',
  },
  {
    id: '4',
    name: 'Gestão de Conflitos',
    description: 'Habilidade em mediar e resolver disputas interpessoais na equipe.',
    type: 'Gestor',
    status: 'Inativo',
  },
]

export default function CriteriosTab() {
  const { toast } = useToast()
  const [criteria, setCriteria] = useState<Criterion[]>(mockData)
  const [filter, setFilter] = useState<string>('Todos')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteOpen, setDeleteDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<Omit<Criterion, 'id'>>({
    name: '',
    description: '',
    type: 'Funcionário',
    status: 'Ativo',
  })

  const filteredCriteria = criteria.filter((c) => filter === 'Todos' || c.type === filter)

  const handleEdit = (c: Criterion) => {
    setFormData(c)
    setEditingId(c.id)
    setDialogOpen(true)
  }
  const handleNew = () => {
    setFormData({ name: '', description: '', type: 'Funcionário', status: 'Ativo' })
    setEditingId(null)
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name || !formData.description)
      return toast({
        title: 'Erro',
        description: 'Preencha todos os campos.',
        variant: 'destructive',
      })
    if (editingId)
      setCriteria(criteria.map((c) => (c.id === editingId ? { ...formData, id: editingId } : c)))
    else setCriteria([...criteria, { ...formData, id: Math.random().toString() }])
    toast({
      title: 'Sucesso',
      description: editingId ? 'Critério atualizado com sucesso.' : 'Novo critério adicionado.',
    })
    setDialogOpen(false)
  }

  const handleDelete = () => {
    if (deletingId) setCriteria(criteria.filter((c) => c.id !== deletingId))
    setDeleteDialogOpen(false)
    toast({ title: 'Removido', description: 'O critério foi deletado permanentemente.' })
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle className="text-xl">Critérios de Avaliação</CardTitle>
          <CardDescription>
            Gerencie os parâmetros globais usados nas avaliações de desempenho.
          </CardDescription>
        </div>
        <Button
          onClick={handleNew}
          className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white w-full sm:w-auto transition-transform active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 mr-2" /> Adicionar Critério
        </Button>
      </CardHeader>
      <CardContent className="space-y-4 px-0 md:px-6">
        <div className="flex items-center gap-2 max-w-xs px-4 md:px-0">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="focus:ring-[#ea5543]">
              <SelectValue placeholder="Filtrar por tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os tipos</SelectItem>
              <SelectItem value="Funcionário">Funcionário</SelectItem>
              <SelectItem value="Gestor">Gestor</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[600px]">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="hidden md:table-cell">Descrição</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCriteria.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Nenhum critério encontrado com o filtro atual.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCriteria.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="hidden md:table-cell max-w-[250px] truncate text-muted-foreground">
                      {c.description}
                    </TableCell>
                    <TableCell>
                      {c.type === 'Gestor' ? (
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
                          c.status === 'Ativo'
                            ? 'text-emerald-600 border-emerald-200 bg-emerald-50'
                            : 'text-muted-foreground'
                        }
                      >
                        {c.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(c)}
                        className="hover:bg-muted/80"
                      >
                        <Pencil className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDeletingId(c.id)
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
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Editar Critério' : 'Novo Critério de Avaliação'}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Capacidade de Liderança"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descreva o que será avaliado..."
                className="focus-visible:ring-[#ea5543] resize-none"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo de Avaliado</Label>
                <Select
                  value={formData.type}
                  onValueChange={(val: any) => setFormData({ ...formData, type: val })}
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
                <Label>Status Inicial</Label>
                <Select
                  value={formData.status}
                  onValueChange={(val: any) => setFormData({ ...formData, status: val })}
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
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white">
              Salvar Parâmetro
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza absoluta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O critério será removido permanentemente do banco de
              dados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Deletar Critério
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
