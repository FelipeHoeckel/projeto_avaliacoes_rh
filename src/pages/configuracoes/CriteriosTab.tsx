import { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, ShieldAlert, UserIcon, Filter, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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

interface Criterion {
  id: string
  name: string
  dimension: string
  type: 'Funcionário' | 'Gestor'
  weight: number
  status: 'Ativo' | 'Inativo'
}

const DIMENSIONS = {
  Funcionário: ['Técnica', 'Comportamental', 'Cultura e Valores', 'Produtividade'],
  Gestor: ['Liderança', 'Visão Estratégica', 'Gestão de Pessoas', 'Resultados de Negócio'],
}

const mockData: Criterion[] = [
  {
    id: '1',
    name: 'Comunicação Interpessoal',
    dimension: 'Comportamental',
    type: 'Funcionário',
    weight: 20,
    status: 'Ativo',
  },
  {
    id: '2',
    name: 'Alinhamento Estratégico',
    dimension: 'Visão Estratégica',
    type: 'Gestor',
    weight: 30,
    status: 'Ativo',
  },
  {
    id: '3',
    name: 'Qualidade das Entregas',
    dimension: 'Técnica',
    type: 'Funcionário',
    weight: 40,
    status: 'Ativo',
  },
  {
    id: '4',
    name: 'Desenvolvimento da Equipe',
    dimension: 'Gestão de Pessoas',
    type: 'Gestor',
    weight: 25,
    status: 'Inativo',
  },
]

export default function CriteriosTab() {
  const { toast } = useToast()
  const [criteria, setCriteria] = useState<Criterion[]>(mockData)

  // Filters
  const [filterType, setFilterType] = useState<string>('Todos')
  const [filterDimension, setFilterDimension] = useState<string>('Todos')

  // Dialogs state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteOpen, setDeleteDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState<Omit<Criterion, 'id'>>({
    name: '',
    dimension: '',
    type: 'Funcionário',
    weight: 0,
    status: 'Ativo',
  })

  const availableFilterDimensions = useMemo(() => {
    if (filterType === 'Todos') {
      return Array.from(new Set([...DIMENSIONS['Funcionário'], ...DIMENSIONS['Gestor']])).sort()
    }
    return DIMENSIONS[filterType as 'Funcionário' | 'Gestor']
  }, [filterType])

  // Handle filter type change to reset dimension filter if needed
  const handleFilterTypeChange = (val: string) => {
    setFilterType(val)
    setFilterDimension('Todos')
  }

  const filteredCriteria = useMemo(() => {
    return criteria.filter((c) => {
      const matchType = filterType === 'Todos' || c.type === filterType
      const matchDim = filterDimension === 'Todos' || c.dimension === filterDimension
      return matchType && matchDim
    })
  }, [criteria, filterType, filterDimension])

  const availableFormDimensions = useMemo(() => {
    return DIMENSIONS[formData.type] || []
  }, [formData.type])

  const handleEdit = (c: Criterion) => {
    setFormData({
      name: c.name,
      dimension: c.dimension,
      type: c.type,
      weight: c.weight,
      status: c.status,
    })
    setEditingId(c.id)
    setDialogOpen(true)
  }

  const handleNew = () => {
    setFormData({ name: '', dimension: '', type: 'Funcionário', weight: 0, status: 'Ativo' })
    setEditingId(null)
    setDialogOpen(true)
  }

  const handleTypeChange = (newType: 'Funcionário' | 'Gestor') => {
    setFormData({ ...formData, type: newType, dimension: '' }) // Reset dimension when type changes
  }

  const handleSave = () => {
    if (!formData.name || !formData.dimension) {
      return toast({
        title: 'Campos Obrigatórios',
        description: 'Preencha o nome e selecione uma dimensão.',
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

    const newCriterionData = { ...formData, weight: weightValue }

    if (editingId) {
      setCriteria(
        criteria.map((c) => (c.id === editingId ? { ...newCriterionData, id: editingId } : c)),
      )
    } else {
      setCriteria([...criteria, { ...newCriterionData, id: Math.random().toString() }])
    }

    toast({
      title: 'Sucesso',
      description: editingId
        ? 'Critério atualizado com sucesso.'
        : 'Novo critério adicionado ao sistema.',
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
          <CardTitle className="text-xl">Critérios e Pesos</CardTitle>
          <CardDescription>
            Gerencie os parâmetros, dimensões e o impacto percentual de cada critério nas
            avaliações.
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
        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-3 px-4 md:px-0">
          <div className="flex items-center gap-2 w-full sm:w-[200px]">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            <Select value={filterType} onValueChange={handleFilterTypeChange}>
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

          <div className="flex items-center gap-2 w-full sm:w-[220px]">
            <Layers className="h-4 w-4 text-muted-foreground shrink-0" />
            <Select value={filterDimension} onValueChange={setFilterDimension}>
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Filtrar por Dimensão" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todas as Dimensões</SelectItem>
                {availableFilterDimensions.map((dim) => (
                  <SelectItem key={dim} value={dim}>
                    {dim}
                  </SelectItem>
                ))}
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
                <TableHead>Dimensão</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Peso %</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCriteria.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhum critério encontrado com os filtros atuais.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCriteria.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="text-muted-foreground">{c.dimension}</TableCell>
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
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{c.weight}%</span>
                        <div className="h-1.5 w-12 bg-secondary/20 rounded-full overflow-hidden hidden lg:block">
                          <div
                            className="h-full bg-[#ea5543] rounded-full"
                            style={{ width: `${c.weight}%` }}
                          />
                        </div>
                      </div>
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
                        className="hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="h-4 w-4" />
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

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Editar Critério' : 'Novo Critério de Avaliação'}
            </DialogTitle>
            <DialogDescription>
              Configure os detalhes e o peso deste critério para o cálculo final.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Nome do Critério</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Comunicação Interpessoal"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo de Avaliado</Label>
                <Select
                  value={formData.type}
                  onValueChange={(val: 'Funcionário' | 'Gestor') => handleTypeChange(val)}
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
                <Label>Dimensão</Label>
                <Select
                  value={formData.dimension}
                  onValueChange={(val) => setFormData({ ...formData, dimension: val })}
                >
                  <SelectTrigger className="focus:ring-[#ea5543]">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableFormDimensions.map((dim) => (
                      <SelectItem key={dim} value={dim}>
                        {dim}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white">
              {editingId ? 'Salvar Alterações' : 'Criar Critério'}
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
              Esta ação não pode ser desfeita. O critério será removido permanentemente e não
              afetará avaliações passadas.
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
