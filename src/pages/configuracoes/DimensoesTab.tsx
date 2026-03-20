import { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, ShieldAlert, UserIcon, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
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

interface Dimension {
  id: string
  name: string
  description: string
  type: 'Funcionário' | 'Gestor'
  weight: number
  status: 'Ativo' | 'Inativo'
}

const mockData: Dimension[] = [
  {
    id: '1',
    name: 'Comportamental',
    description:
      'Avaliação das atitudes, postura e relacionamento interpessoal no ambiente de trabalho.',
    type: 'Funcionário',
    weight: 40,
    status: 'Ativo',
  },
  {
    id: '2',
    name: 'Técnica',
    description:
      'Nível de domínio das habilidades e conhecimentos específicos necessários para a função.',
    type: 'Funcionário',
    weight: 60,
    status: 'Ativo',
  },
  {
    id: '3',
    name: 'Liderança',
    description: 'Capacidade de engajar, motivar, desenvolver a equipe e atuar como facilitador.',
    type: 'Gestor',
    weight: 50,
    status: 'Ativo',
  },
  {
    id: '4',
    name: 'Visão Estratégica',
    description:
      'Alinhamento com os objetivos da empresa e capacidade de planejamento a longo prazo.',
    type: 'Gestor',
    weight: 50,
    status: 'Inativo',
  },
]

export default function DimensoesTab() {
  const { toast } = useToast()
  const [dimensions, setDimensions] = useState<Dimension[]>(mockData)

  // Filters
  const [filterType, setFilterType] = useState<string>('Todos')

  // Dialogs state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteOpen, setDeleteDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState<Omit<Dimension, 'id'>>({
    name: '',
    description: '',
    type: 'Funcionário',
    weight: 0,
    status: 'Ativo',
  })

  const filteredDimensions = useMemo(() => {
    return dimensions.filter((d) => filterType === 'Todos' || d.type === filterType)
  }, [dimensions, filterType])

  const handleEdit = (d: Dimension) => {
    setFormData({
      name: d.name,
      description: d.description,
      type: d.type,
      weight: d.weight,
      status: d.status,
    })
    setEditingId(d.id)
    setDialogOpen(true)
  }

  const handleNew = () => {
    setFormData({ name: '', description: '', type: 'Funcionário', weight: 0, status: 'Ativo' })
    setEditingId(null)
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name || !formData.description) {
      return toast({
        title: 'Campos Obrigatórios',
        description: 'Preencha o nome e a descrição da dimensão.',
        variant: 'destructive',
      })
    }

    const weightValue = Number(formData.weight)
    if (isNaN(weightValue) || weightValue < 0 || weightValue > 100) {
      return toast({
        title: 'Peso Inválido',
        description: 'O peso deve ser um valor numérico entre 0 e 100.',
        variant: 'destructive',
      })
    }

    const newDimensionData = { ...formData, weight: weightValue }

    if (editingId) {
      setDimensions(
        dimensions.map((d) => (d.id === editingId ? { ...newDimensionData, id: editingId } : d)),
      )
    } else {
      setDimensions([...dimensions, { ...newDimensionData, id: Math.random().toString() }])
    }

    toast({
      title: 'Sucesso',
      description: editingId
        ? 'Dimensão atualizada com sucesso.'
        : 'Nova dimensão adicionada ao sistema.',
    })
    setDialogOpen(false)
  }

  const handleDelete = () => {
    if (deletingId) setDimensions(dimensions.filter((d) => d.id !== deletingId))
    setDeleteDialogOpen(false)
    toast({ title: 'Removida', description: 'A dimensão foi deletada permanentemente.' })
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle className="text-xl">Dimensões de Avaliação</CardTitle>
          <CardDescription>
            Gerencie as dimensões, descrições e o impacto percentual nas avaliações.
          </CardDescription>
        </div>
        <Button
          onClick={handleNew}
          className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white w-full sm:w-auto transition-transform active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 mr-2" /> Adicionar Dimensão
        </Button>
      </CardHeader>
      <CardContent className="space-y-4 px-0 md:px-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-3 px-4 md:px-0">
          <div className="flex items-center gap-2 w-full sm:w-[200px]">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Tipo de Avaliado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os tipos</SelectItem>
                <SelectItem value="Funcionário">Funcionário</SelectItem>
                <SelectItem value="Gestor">Gestor</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead className="w-[35%]">Descrição</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Peso %</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDimensions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhuma dimensão encontrada com os filtros atuais.
                  </TableCell>
                </TableRow>
              ) : (
                filteredDimensions.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.name}</TableCell>
                    <TableCell className="text-muted-foreground text-xs max-w-[200px] sm:max-w-[300px]">
                      <div className="line-clamp-2 whitespace-normal" title={d.description}>
                        {d.description}
                      </div>
                    </TableCell>
                    <TableCell>
                      {d.type === 'Gestor' ? (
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
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{d.weight}%</span>
                        <div className="h-1.5 w-12 bg-secondary/20 rounded-full overflow-hidden hidden lg:block">
                          <div
                            className="h-full bg-[#ea5543] rounded-full"
                            style={{ width: `${d.weight}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          d.status === 'Ativo'
                            ? 'text-emerald-600 border-emerald-200 bg-emerald-50'
                            : 'text-muted-foreground'
                        }
                      >
                        {d.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(d)}
                        className="hover:bg-muted/80 text-muted-foreground hover:text-foreground"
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

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Editar Dimensão' : 'Nova Dimensão de Avaliação'}
            </DialogTitle>
            <DialogDescription>
              Configure os detalhes e o peso desta dimensão para o cálculo final.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Nome da Dimensão</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Comportamental"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>

            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descreva o que será avaliado nesta dimensão..."
                className="focus-visible:ring-[#ea5543] min-h-[80px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo de Avaliado</Label>
                <Select
                  value={formData.type}
                  onValueChange={(val: 'Funcionário' | 'Gestor') =>
                    setFormData({ ...formData, type: val })
                  }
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
                <Label>Peso (%)</Label>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.weight === 0 && !editingId ? '' : formData.weight}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        weight: e.target.value === '' ? 0 : Number(e.target.value),
                      })
                    }
                    placeholder="Ex: 20"
                    className="focus-visible:ring-[#ea5543] pr-8"
                  />
                  <span className="absolute right-3 top-2.5 text-muted-foreground text-sm">%</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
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
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white">
              {editingId ? 'Salvar Alterações' : 'Criar Dimensão'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza absoluta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A dimensão será removida permanentemente e não
              afetará avaliações passadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Deletar Dimensão
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
