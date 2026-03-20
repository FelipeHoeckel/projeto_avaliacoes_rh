import React, { useState, useMemo } from 'react'
import { Search, Edit2, ChevronDown, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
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
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'

const performanceOptions = [
  'Atingimento de Metas',
  'Qualidade Técnica',
  'Resolução de Problemas',
  'Entrega no Prazo',
  'Trabalho em Equipe',
  'Satisfação do Cliente',
]
const potentialOptions = [
  'Liderança',
  'Proatividade',
  'Inovação',
  'Adaptabilidade',
  'Inteligência Emocional',
  'Visão Sistêmica',
]

const DIMENSIONS = ['Comportamental', 'Técnica', 'Liderança', 'Visão Estratégica']

type Criterion = {
  id: string
  title: string
  dimension: string
}

type Descritivo = {
  id: number
  cargoName: string
  competencies: string
  performance: string[]
  potential: string[]
  criteria: Criterion[]
}

const initialData: Descritivo[] = [
  {
    id: 1,
    cargoName: 'Desenvolvedor Frontend Sênior',
    competencies: 'React, TypeScript, UI/UX, CSS',
    performance: ['Qualidade Técnica', 'Resolução de Problemas'],
    potential: ['Proatividade', 'Inovação'],
    criteria: [
      { id: 'c1', title: 'Qualidade do Código e Boas Práticas', dimension: 'Técnica' },
      { id: 'c2', title: 'Comunicação e Trabalho em Equipe', dimension: 'Comportamental' },
    ],
  },
  {
    id: 2,
    cargoName: 'Gerente de Recursos Humanos',
    competencies: 'Gestão de Conflitos, Recrutamento, Feedback',
    performance: ['Trabalho em Equipe', 'Atingimento de Metas'],
    potential: ['Liderança', 'Inteligência Emocional'],
    criteria: [
      { id: 'c3', title: 'Engajamento da Equipe', dimension: 'Liderança' },
      { id: 'c4', title: 'Planejamento de Contratações', dimension: 'Visão Estratégica' },
    ],
  },
  {
    id: 3,
    cargoName: 'Analista Financeiro Pleno',
    competencies: 'Excel Avançado, Conciliação, Matemática Financeira',
    performance: ['Entrega no Prazo', 'Resolução de Problemas'],
    potential: ['Visão Sistêmica'],
    criteria: [{ id: 'c5', title: 'Acuracidade nos Relatórios', dimension: 'Técnica' }],
  },
  {
    id: 4,
    cargoName: 'Diretor de Tecnologia (CTO)',
    competencies: 'Estratégia de TI, Arquitetura de Sistemas, Gestão de Pessoas',
    performance: ['Atingimento de Metas', 'Satisfação do Cliente'],
    potential: ['Liderança', 'Inovação', 'Visão Sistêmica'],
    criteria: [],
  },
  {
    id: 5,
    cargoName: 'Assistente de Marketing',
    competencies: 'Redes Sociais, Canva, Copywriting',
    performance: ['Entrega no Prazo'],
    potential: ['Adaptabilidade', 'Proatividade'],
    criteria: [],
  },
]

function MultiSelect({
  label,
  options,
  selected,
  onChange,
}: {
  label: string
  options: string[]
  selected: string[]
  onChange: (val: string[]) => void
}) {
  return (
    <div className="space-y-2">
      <Label className="text-[#6b7280]">{label}</Label>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between font-normal text-[#6b7280] focus-visible:ring-[#ea5543]"
          >
            {selected.length > 0 ? `${selected.length} selecionados` : 'Selecione...'}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-full min-w-[300px]">
          {options.map((opt) => (
            <DropdownMenuCheckboxItem
              key={opt}
              checked={selected.includes(opt)}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={(checked) =>
                checked ? onChange([...selected, opt]) : onChange(selected.filter((i) => i !== opt))
              }
            >
              {opt}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

const RenderBadges = ({ items }: { items: string[] }) => (
  <div className="flex flex-wrap gap-1">
    {items.length > 0 ? (
      items.map((item, i) => (
        <Badge
          key={i}
          className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none font-medium text-xs"
        >
          {item}
        </Badge>
      ))
    ) : (
      <span className="text-[#6b7280] text-xs">Não definido</span>
    )}
  </div>
)

export default function DescritivosTab() {
  const { toast } = useToast()
  const [descriptions, setDescriptions] = useState<Descritivo[]>(initialData)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState<Descritivo>(initialData[0])

  // Criteria Management State
  const [isCritDialogOpen, setIsCritDialogOpen] = useState(false)
  const [critFormData, setCritFormData] = useState<Criterion>({ id: '', title: '', dimension: '' })
  const [critToDelete, setCritToDelete] = useState<string | null>(null)

  const filtered = descriptions.filter((d) =>
    d.cargoName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const openDialog = (desc: Descritivo) => {
    setFormData({ ...desc, criteria: desc.criteria || [] })
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    setDescriptions(descriptions.map((d) => (d.id === formData.id ? formData : d)))
    setIsDialogOpen(false)
    toast({ title: 'Sucesso', description: 'Descritivo de função atualizado.' })
  }

  // Group criteria by dimension for visual grouping
  const groupedCriteria = useMemo(() => {
    const criteria = formData.criteria || []
    return criteria.reduce(
      (acc, curr) => {
        if (!acc[curr.dimension]) acc[curr.dimension] = []
        acc[curr.dimension].push(curr)
        return acc
      },
      {} as Record<string, Criterion[]>,
    )
  }, [formData.criteria])

  const handleSaveCrit = () => {
    if (!critFormData.title || !critFormData.dimension) {
      toast({
        title: 'Atenção',
        description: 'Preencha todos os campos do critério.',
        variant: 'destructive',
      })
      return
    }

    if (critFormData.id) {
      // Edit
      setFormData((prev) => ({
        ...prev,
        criteria: prev.criteria.map((c) => (c.id === critFormData.id ? critFormData : c)),
      }))
      toast({ title: 'Sucesso', description: 'Critério atualizado com sucesso.' })
    } else {
      // Add
      const newCrit = { ...critFormData, id: Math.random().toString() }
      setFormData((prev) => ({
        ...prev,
        criteria: [...(prev.criteria || []), newCrit],
      }))
      toast({ title: 'Sucesso', description: 'Novo critério adicionado.' })
    }
    setIsCritDialogOpen(false)
  }

  const confirmDeleteCrit = () => {
    if (critToDelete) {
      setFormData((prev) => ({
        ...prev,
        criteria: prev.criteria.filter((c) => c.id !== critToDelete),
      }))
      toast({ title: 'Removido', description: 'O critério foi removido da lista.' })
    }
    setCritToDelete(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6b7280]" />
          <Input
            placeholder="Buscar por cargo..."
            className="pl-9 focus-visible:ring-[#ea5543]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#6b7280] min-w-[200px]">Cargo</TableHead>
                <TableHead className="text-[#6b7280] min-w-[250px]">Competências</TableHead>
                <TableHead className="text-[#6b7280] min-w-[200px]">
                  Critérios Performance
                </TableHead>
                <TableHead className="text-[#6b7280] min-w-[200px]">Critérios Potencial</TableHead>
                <TableHead className="text-right text-[#6b7280]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((desc) => (
                <TableRow key={desc.id} className="hover:bg-muted/50 transition-colors">
                  <TableCell className="font-medium text-foreground">{desc.cargoName}</TableCell>
                  <TableCell className="text-[#6b7280] text-sm">
                    {desc.competencies || '-'}
                  </TableCell>
                  <TableCell>
                    <RenderBadges items={desc.performance} />
                  </TableCell>
                  <TableCell>
                    <RenderBadges items={desc.potential} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openDialog(desc)}
                      className="text-[#6b7280] hover:text-[#ea5543]"
                    >
                      <Edit2 className="h-4 w-4 mr-2" /> Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-[#6b7280]">
                    Nenhum descritivo encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Main Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl text-foreground">
              Editar Descritivo de Função
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Cargo</Label>
              <Input
                value={formData.cargoName}
                readOnly
                className="bg-muted/50 text-[#6b7280] cursor-not-allowed focus-visible:ring-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Competências (separadas por vírgula)</Label>
              <Input
                value={formData.competencies}
                onChange={(e) => setFormData({ ...formData, competencies: e.target.value })}
                placeholder="Ex: Liderança, Comunicação, React..."
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MultiSelect
                label="Critérios de Performance"
                options={performanceOptions}
                selected={formData.performance}
                onChange={(val) => setFormData({ ...formData, performance: val })}
              />
              <MultiSelect
                label="Critérios de Potencial"
                options={potentialOptions}
                selected={formData.potential}
                onChange={(val) => setFormData({ ...formData, potential: val })}
              />
            </div>

            {/* New Criteria Management Section */}
            <div className="mt-8 pt-6 border-t border-border space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-semibold text-foreground">
                    Critérios de Avaliação
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Defina os padrões de desempenho específicos para este cargo.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    setCritFormData({ id: '', title: '', dimension: '' })
                    setIsCritDialogOpen(true)
                  }}
                  className="bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98]"
                  size="sm"
                >
                  <Plus className="w-4 h-4 mr-1.5" /> Adicionar
                </Button>
              </div>

              <div className="border rounded-md overflow-hidden bg-background">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-medium">Título</TableHead>
                      <TableHead className="font-medium w-[150px]">Dimensão</TableHead>
                      <TableHead className="font-medium text-right w-[100px]">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.keys(groupedCriteria).length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground py-6">
                          Nenhum critério cadastrado para este cargo.
                        </TableCell>
                      </TableRow>
                    )}
                    {Object.entries(groupedCriteria).map(([dimension, items]) => (
                      <React.Fragment key={dimension}>
                        {/* Group Header */}
                        <TableRow className="bg-muted/30 hover:bg-muted/30">
                          <TableCell
                            colSpan={3}
                            className="font-semibold text-sm text-foreground py-2 shadow-[inset_0_1px_0_hsl(var(--border))]"
                          >
                            {dimension}
                          </TableCell>
                        </TableRow>
                        {/* Group Items */}
                        {items.map((crit) => (
                          <TableRow
                            key={crit.id}
                            className="hover:bg-muted/50 group transition-colors"
                          >
                            <TableCell className="pl-6 text-sm font-medium">{crit.title}</TableCell>
                            <TableCell>
                              <Badge className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none font-medium shadow-none">
                                {crit.dimension}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                                  onClick={() => {
                                    setCritFormData(crit)
                                    setIsCritDialogOpen(true)
                                  }}
                                >
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                  onClick={() => setCritToDelete(crit.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="text-[#6b7280]"
            >
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ee725f] text-white">
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Criterion Add/Edit Dialog */}
      <Dialog open={isCritDialogOpen} onOpenChange={setIsCritDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{critFormData.id ? 'Editar Critério' : 'Adicionar Critério'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Título do Critério</Label>
              <Input
                placeholder="Ex: Qualidade de Entrega"
                value={critFormData.title}
                onChange={(e) => setCritFormData({ ...critFormData, title: e.target.value })}
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>Dimensão Associada</Label>
              <Select
                value={critFormData.dimension}
                onValueChange={(val) => setCritFormData({ ...critFormData, dimension: val })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione uma dimensão" />
                </SelectTrigger>
                <SelectContent>
                  {DIMENSIONS.map((dim) => (
                    <SelectItem key={dim} value={dim}>
                      {dim}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCritDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveCrit} className="bg-[#ea5543] hover:bg-[#ee725f] text-white">
              {critFormData.id ? 'Salvar Critério' : 'Adicionar Critério'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert */}
      <AlertDialog open={!!critToDelete} onOpenChange={(open) => !open && setCritToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Critério?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação removerá o critério da lista. Você ainda precisará salvar o descritivo de
              função para persistir esta alteração.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteCrit}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
