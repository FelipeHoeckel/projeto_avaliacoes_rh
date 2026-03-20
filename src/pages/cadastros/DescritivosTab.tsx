import { useState } from 'react'
import { Search, Edit2, ChevronDown } from 'lucide-react'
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
import { Label } from '@/components/ui/label'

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

const initialData = [
  {
    id: 1,
    cargoName: 'Desenvolvedor Frontend Sênior',
    competencies: 'React, TypeScript, UI/UX, CSS',
    performance: ['Qualidade Técnica', 'Resolução de Problemas'],
    potential: ['Proatividade', 'Inovação'],
  },
  {
    id: 2,
    cargoName: 'Gerente de Recursos Humanos',
    competencies: 'Gestão de Conflitos, Recrutamento, Feedback',
    performance: ['Trabalho em Equipe', 'Atingimento de Metas'],
    potential: ['Liderança', 'Inteligência Emocional'],
  },
  {
    id: 3,
    cargoName: 'Analista Financeiro Pleno',
    competencies: 'Excel Avançado, Conciliação, Matemática Financeira',
    performance: ['Entrega no Prazo', 'Resolução de Problemas'],
    potential: ['Visão Sistêmica'],
  },
  {
    id: 4,
    cargoName: 'Diretor de Tecnologia (CTO)',
    competencies: 'Estratégia de TI, Arquitetura de Sistemas, Gestão de Pessoas',
    performance: ['Atingimento de Metas', 'Satisfação do Cliente'],
    potential: ['Liderança', 'Inovação', 'Visão Sistêmica'],
  },
  {
    id: 5,
    cargoName: 'Assistente de Marketing',
    competencies: 'Redes Sociais, Canva, Copywriting',
    performance: ['Entrega no Prazo'],
    potential: ['Adaptabilidade', 'Proatividade'],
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
          <Button variant="outline" className="w-full justify-between font-normal text-[#6b7280]">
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
          className="bg-[#f9c3ad] text-[#ea5543] hover:bg-[#f9c3ad] border-none font-normal text-xs"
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
  const [descriptions, setDescriptions] = useState(initialData)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState(initialData[0])

  const filtered = descriptions.filter((d) =>
    d.cargoName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const openDialog = (desc: (typeof initialData)[0]) => {
    setFormData({ ...desc })
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    setDescriptions(descriptions.map((d) => (d.id === formData.id ? formData : d)))
    setIsDialogOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6b7280]" />
          <Input
            placeholder="Buscar por cargo..."
            className="pl-9"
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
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
          <DialogFooter>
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
    </div>
  )
}
