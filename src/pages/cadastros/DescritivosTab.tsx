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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { RichTextEditor } from '@/components/RichTextEditor'
import { cn } from '@/lib/utils'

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
  missao?: string
  atividadesEspecificas?: string
  atividadesGerais?: string
  competenciaTecnica?: string
  habilidades?: string
  autonomia?: string
}

const defaultDescFields = {
  missao: '',
  atividadesEspecificas: '',
  atividadesGerais: '',
  competenciaTecnica: '',
  habilidades: '',
  autonomia: '',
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
    missao:
      '<b>Liderar</b> o desenvolvimento de interfaces de usuário escaláveis, responsivas e de alta performance.',
    atividadesEspecificas:
      '<ul><li>Desenvolver novas funcionalidades usando React.</li><li>Revisar código de outros desenvolvedores.</li><li>Otimizar performance de carregamento.</li></ul>',
    atividadesGerais:
      '<ul><li>Participar de reuniões de planejamento.</li><li>Documentar arquitetura do front-end.</li></ul>',
    competenciaTecnica:
      '<div>Graduação em Ciência da Computação ou afins.<br>Experiência de no mínimo 5 anos com desenvolvimento Frontend.<br>Proficiência em <span style="color: #ea5543;">TypeScript e React</span>.</div>',
    habilidades:
      '<div>Excelente comunicação, capacidade de resolução de problemas complexos e mentoria de desenvolvedores júniores.</div>',
    autonomia: '<div>Alta autonomia técnica para decisões de arquitetura Frontend.</div>',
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
    ...defaultDescFields,
  },
  {
    id: 3,
    cargoName: 'Analista Financeiro Pleno',
    competencies: 'Excel Avançado, Conciliação, Matemática Financeira',
    performance: ['Entrega no Prazo', 'Resolução de Problemas'],
    potential: ['Visão Sistêmica'],
    criteria: [{ id: 'c5', title: 'Acuracidade nos Relatórios', dimension: 'Técnica' }],
    ...defaultDescFields,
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
            className="w-full justify-between font-normal text-[#6b7280] focus-visible:ring-[#ea5543] border-[#f9c3ad]/50 hover:border-[#ea5543]/50 hover:bg-[#f9c3ad]/10"
          >
            {selected.length > 0 ? `${selected.length} selecionados` : 'Selecione...'}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-full min-w-[300px] border-[#f9c3ad]">
          {options.map((opt) => (
            <DropdownMenuCheckboxItem
              key={opt}
              checked={selected.includes(opt)}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={(checked) =>
                checked ? onChange([...selected, opt]) : onChange(selected.filter((i) => i !== opt))
              }
              className="focus:bg-[#f9c3ad]/30 focus:text-[#ea5543]"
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
          className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none font-medium text-xs shadow-none"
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

  const openDialog = (desc?: Descritivo) => {
    if (desc) {
      setFormData({ ...defaultDescFields, ...desc, criteria: desc.criteria || [] })
    } else {
      setFormData({
        id: Date.now(),
        cargoName: '',
        competencies: '',
        performance: [],
        potential: [],
        criteria: [],
        ...defaultDescFields,
      })
    }
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.cargoName) {
      toast({
        title: 'Atenção',
        description: 'O nome do cargo é obrigatório.',
        variant: 'destructive',
      })
      return
    }

    const isExisting = descriptions.some((d) => d.id === formData.id)
    if (isExisting) {
      setDescriptions(descriptions.map((d) => (d.id === formData.id ? formData : d)))
    } else {
      setDescriptions([...descriptions, formData])
    }

    setIsDialogOpen(false)
    toast({ title: 'Sucesso', description: 'Descritivo de função salvo.' })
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
      setFormData((prev) => ({
        ...prev,
        criteria: prev.criteria.map((c) => (c.id === critFormData.id ? critFormData : c)),
      }))
      toast({ title: 'Sucesso', description: 'Critério atualizado com sucesso.' })
    } else {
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

  const isEditingExisting = descriptions.some((d) => d.id === formData.id)

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6b7280]" />
          <Input
            placeholder="Buscar por cargo..."
            className="pl-9 focus-visible:ring-[#ea5543] border-[#f9c3ad]/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button
          onClick={() => openDialog()}
          className="bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Novo Descritivo
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-[#f9c3ad]/30 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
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
                <TableRow
                  key={desc.id}
                  className="hover:bg-[#f9c3ad]/10 transition-colors border-[#f9c3ad]/20"
                >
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
                      className="text-[#6b7280] hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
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
        <DialogContent className="sm:max-w-[850px] w-[95vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden border-[#ea5543]/20 shadow-lg">
          <DialogHeader className="p-6 pb-4 border-b border-[#f9c3ad]/30 shrink-0 bg-background">
            <DialogTitle className="text-xl text-foreground flex items-center gap-2">
              <div className="w-2 h-6 bg-[#ea5543] rounded-sm" />
              {isEditingExisting ? 'Editar Descritivo de Função' : 'Novo Descritivo de Função'}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="details" className="flex-1 flex flex-col overflow-hidden">
            <div className="px-6 pt-4 shrink-0 bg-background">
              <TabsList className="grid w-full grid-cols-2 bg-muted/40 p-1">
                <TabsTrigger
                  value="details"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Detalhes do Cargo
                </TabsTrigger>
                <TabsTrigger
                  value="criteria"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Critérios de Avaliação
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-background custom-scrollbar">
              <TabsContent
                value="details"
                className="m-0 space-y-8 animate-fade-in focus-visible:outline-none"
              >
                {/* Basic Info */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">Cargo</Label>
                    <Input
                      value={formData.cargoName}
                      onChange={(e) => setFormData({ ...formData, cargoName: e.target.value })}
                      readOnly={isEditingExisting}
                      placeholder="Ex: Analista de Sistemas"
                      className={cn(
                        'focus-visible:ring-[#ea5543] border-[#f9c3ad]/50',
                        isEditingExisting &&
                          'bg-muted/50 text-[#6b7280] cursor-not-allowed focus-visible:ring-0',
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">Competências (separadas por vírgula)</Label>
                    <Input
                      value={formData.competencies}
                      onChange={(e) => setFormData({ ...formData, competencies: e.target.value })}
                      placeholder="Ex: Liderança, Comunicação, React..."
                      className="focus-visible:ring-[#ea5543] border-[#f9c3ad]/50"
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
                </div>

                {/* Advanced Rich Text Sections */}
                <div className="space-y-6 pt-8 border-t border-[#f9c3ad]/30">
                  <div>
                    <Label className="text-lg font-semibold text-foreground">
                      Detalhamentos Avançados
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Preencha as informações ricas sobre a função para documentação profissional.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-8">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Missão do Cargo
                      </Label>
                      <RichTextEditor
                        value={formData.missao || ''}
                        onChange={(val) => setFormData({ ...formData, missao: val })}
                        placeholder="Descreva a missão principal do cargo..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Atividades Específicas
                      </Label>
                      <RichTextEditor
                        value={formData.atividadesEspecificas || ''}
                        onChange={(val) => setFormData({ ...formData, atividadesEspecificas: val })}
                        placeholder="Liste as atividades diárias e específicas do cargo..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Atividades Gerais
                      </Label>
                      <RichTextEditor
                        value={formData.atividadesGerais || ''}
                        onChange={(val) => setFormData({ ...formData, atividadesGerais: val })}
                        placeholder="Liste as atividades gerais e transversais..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Competência Técnica (Escolaridade/Experiência)
                      </Label>
                      <RichTextEditor
                        value={formData.competenciaTecnica || ''}
                        onChange={(val) => setFormData({ ...formData, competenciaTecnica: val })}
                        placeholder="Especifique escolaridade, cursos, vivências e ferramentas..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">
                        Habilidades/Aptidões/Atitudes
                      </Label>
                      <RichTextEditor
                        value={formData.habilidades || ''}
                        onChange={(val) => setFormData({ ...formData, habilidades: val })}
                        placeholder="Descreva as soft skills, postura e atitudes esperadas..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-[#ea5543]">Autonomia</Label>
                      <RichTextEditor
                        value={formData.autonomia || ''}
                        onChange={(val) => setFormData({ ...formData, autonomia: val })}
                        placeholder="Especifique o nível de autonomia e tomada de decisão..."
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="criteria"
                className="m-0 space-y-6 animate-fade-in focus-visible:outline-none"
              >
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <Label className="text-lg font-semibold text-foreground">
                      Critérios de Avaliação
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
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
                    <Plus className="w-4 h-4 mr-1.5" /> Adicionar Critério
                  </Button>
                </div>

                <div className="border border-[#f9c3ad]/30 rounded-md overflow-hidden bg-background">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead className="font-medium text-[#6b7280]">Título</TableHead>
                        <TableHead className="font-medium text-[#6b7280] w-[150px]">
                          Dimensão
                        </TableHead>
                        <TableHead className="font-medium text-[#6b7280] text-right w-[120px]">
                          Ações
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.keys(groupedCriteria).length === 0 && (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                            Nenhum critério cadastrado para este cargo.
                          </TableCell>
                        </TableRow>
                      )}
                      {Object.entries(groupedCriteria).map(([dimension, items]) => (
                        <React.Fragment key={dimension}>
                          <TableRow className="bg-muted/10 hover:bg-muted/10">
                            <TableCell
                              colSpan={3}
                              className="font-semibold text-sm text-[#ea5543] py-2 border-y border-[#f9c3ad]/20 bg-[#f9c3ad]/5"
                            >
                              {dimension}
                            </TableCell>
                          </TableRow>
                          {items.map((crit) => (
                            <TableRow
                              key={crit.id}
                              className="hover:bg-[#f9c3ad]/10 group transition-colors border-[#f9c3ad]/20"
                            >
                              <TableCell className="pl-6 text-sm font-medium">
                                {crit.title}
                              </TableCell>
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
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="p-6 pt-4 border-t border-[#f9c3ad]/30 shrink-0 bg-muted/10">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="text-[#6b7280] border-transparent hover:bg-[#f9c3ad]/20 hover:text-[#ea5543]"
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
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              {critFormData.id ? 'Editar Critério' : 'Adicionar Critério'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Título do Critério</Label>
              <Input
                placeholder="Ex: Qualidade de Entrega"
                value={critFormData.title}
                onChange={(e) => setCritFormData({ ...critFormData, title: e.target.value })}
                className="focus-visible:ring-[#ea5543] border-[#f9c3ad]/50"
              />
            </div>
            <div className="space-y-2">
              <Label>Dimensão Associada</Label>
              <Select
                value={critFormData.dimension}
                onValueChange={(val) => setCritFormData({ ...critFormData, dimension: val })}
              >
                <SelectTrigger className="focus:ring-[#ea5543] border-[#f9c3ad]/50">
                  <SelectValue placeholder="Selecione uma dimensão" />
                </SelectTrigger>
                <SelectContent className="border-[#f9c3ad]">
                  {DIMENSIONS.map((dim) => (
                    <SelectItem
                      key={dim}
                      value={dim}
                      className="focus:bg-[#f9c3ad]/30 focus:text-[#ea5543]"
                    >
                      {dim}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCritDialogOpen(false)}
              className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10"
            >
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
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Critério?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação removerá o critério da lista. Você ainda precisará salvar o descritivo de
              função para persistir esta alteração.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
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
