import { useState, useMemo } from 'react'
import { Pencil, ShieldAlert, UserIcon, Filter } from 'lucide-react'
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
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

interface Criterion {
  id: string
  name: string
  type: 'Funcionário' | 'Gestor'
}

interface RoleWeight {
  id: string
  role: string
  criterionId: string
  weight: number
}

const mockCriteria: Criterion[] = [
  { id: 'c1', name: 'Pontualidade', type: 'Funcionário' },
  { id: 'c2', name: 'Proatividade', type: 'Funcionário' },
  { id: 'c3', name: 'Liderança', type: 'Gestor' },
  { id: 'c4', name: 'Visão Estratégica', type: 'Gestor' },
  { id: 'c5', name: 'Trabalho em Equipe', type: 'Funcionário' },
]

const mockWeights: RoleWeight[] = [
  { id: '1', role: 'Analista', criterionId: 'c1', weight: 40 },
  { id: '2', role: 'Analista', criterionId: 'c2', weight: 60 },
  { id: '3', role: 'Coordenador', criterionId: 'c3', weight: 50 },
  { id: '4', role: 'Coordenador', criterionId: 'c5', weight: 50 },
  { id: '5', role: 'Diretor', criterionId: 'c4', weight: 80 },
  { id: '6', role: 'Diretor', criterionId: 'c3', weight: 20 },
]

export default function PesosTab() {
  const { toast } = useToast()
  const [entries, setEntries] = useState<RoleWeight[]>(mockWeights)
  const [filterRole, setFilterRole] = useState<string>('Todos')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [formData, setFormData] = useState<{ criterionId: string; weight: number | '' }>({
    criterionId: '',
    weight: '',
  })

  const uniqueRoles = useMemo(() => {
    const roles = new Set(entries.map((e) => e.role))
    return Array.from(roles).sort()
  }, [entries])

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => filterRole === 'Todos' || e.role === filterRole)
  }, [entries, filterRole])

  const handleEdit = (entry: RoleWeight) => {
    setEditingId(entry.id)
    setFormData({ criterionId: entry.criterionId, weight: entry.weight })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!editingId) return

    const weightValue = Number(formData.weight)
    if (isNaN(weightValue) || weightValue < 0 || weightValue > 100) {
      toast({
        title: 'Valor Inválido',
        description: 'O peso deve ser um número entre 0 e 100.',
        variant: 'destructive',
      })
      return
    }

    const currentEntry = entries.find((e) => e.id === editingId)
    if (!currentEntry) return

    // Validate if total weight for the role exceeds 100%
    const otherEntriesWeight = entries
      .filter((e) => e.role === currentEntry.role && e.id !== editingId)
      .reduce((acc, e) => acc + e.weight, 0)

    if (otherEntriesWeight + weightValue > 100) {
      toast({
        title: 'Regra de Negócio Violada',
        description: `A soma dos pesos para o cargo "${currentEntry.role}" não pode exceder 100%. Soma atual sem esta edição: ${otherEntriesWeight}%.`,
        variant: 'destructive',
      })
      return
    }

    setEntries(
      entries.map((e) =>
        e.id === editingId ? { ...e, criterionId: formData.criterionId, weight: weightValue } : e,
      ),
    )

    toast({
      title: 'Peso Atualizado',
      description: 'As configurações de peso foram salvas com sucesso.',
    })
    setDialogOpen(false)
  }

  // Get current editing context for display in modal
  const currentEditingEntry = entries.find((e) => e.id === editingId)
  const selectedCriterion = mockCriteria.find((c) => c.id === formData.criterionId)

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle className="text-xl">Pesos de Critérios</CardTitle>
          <CardDescription>
            Defina o impacto percentual de cada critério nas avaliações por cargo.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 px-0 md:px-6">
        <div className="flex items-center gap-2 max-w-xs px-4 md:px-0">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={filterRole} onValueChange={setFilterRole}>
            <SelectTrigger className="focus:ring-[#ea5543]">
              <SelectValue placeholder="Filtrar por cargo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os cargos</SelectItem>
              {uniqueRoles.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[600px]">
            <TableHeader>
              <TableRow>
                <TableHead>Cargo</TableHead>
                <TableHead>Critério</TableHead>
                <TableHead>Peso %</TableHead>
                <TableHead>Tipo Critério</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Nenhum peso de critério encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredEntries.map((entry) => {
                  const criterion = mockCriteria.find((c) => c.id === entry.criterionId)
                  return (
                    <TableRow key={entry.id}>
                      <TableCell className="font-medium">{entry.role}</TableCell>
                      <TableCell>{criterion?.name || 'Desconhecido'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{entry.weight}%</span>
                          <div className="h-1.5 w-16 bg-secondary/20 rounded-full overflow-hidden hidden sm:block">
                            <div
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${entry.weight}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {criterion?.type === 'Gestor' ? (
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
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(entry)}
                          className="text-[#ea5543] hover:text-[#ea5543] hover:bg-[#ea5543]/10"
                        >
                          <Pencil className="h-4 w-4 mr-2" /> Editar
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Peso do Critério</DialogTitle>
            <DialogDescription>
              Ajuste o peso e o critério avaliado. A soma para um mesmo cargo não deve passar de
              100%.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>
                Cargo <span className="text-muted-foreground font-normal">(Leitura)</span>
              </Label>
              <Input
                value={currentEditingEntry?.role || ''}
                readOnly
                disabled
                className="bg-muted/50 cursor-not-allowed text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label>Critério Avaliado</Label>
              <Select
                value={formData.criterionId}
                onValueChange={(val) => setFormData({ ...formData, criterionId: val })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione um critério" />
                </SelectTrigger>
                <SelectContent>
                  {mockCriteria.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Peso (%)</Label>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.weight}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        weight: e.target.value === '' ? '' : Number(e.target.value),
                      })
                    }
                    className="focus-visible:ring-[#ea5543] pr-8"
                  />
                  <span className="absolute right-3 top-2.5 text-muted-foreground text-sm">%</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Tipo do Critério</Label>
                <Input
                  value={selectedCriterion?.type || ''}
                  readOnly
                  disabled
                  className="bg-muted/50 cursor-not-allowed text-muted-foreground"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white">
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
