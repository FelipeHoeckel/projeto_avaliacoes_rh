import { useState } from 'react'
import { Plus, Search, MoreVertical, Edit2, Trash2, ShieldCheck, User } from 'lucide-react'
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
  DropdownMenuItem,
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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

const sectorsList = [
  'Financeiro',
  'Recursos Humanos',
  'Tecnologia',
  'Marketing',
  'Produto',
  'Vendas',
]

const initialCargos = [
  {
    id: 1,
    name: 'Desenvolvedor Frontend Sênior',
    sector: 'Tecnologia',
    description: 'Desenvolvimento e manutenção de interfaces web utilizando React e TypeScript.',
    isManager: false,
    status: 'Ativo',
  },
  {
    id: 2,
    name: 'Gerente de Recursos Humanos',
    sector: 'Recursos Humanos',
    description: 'Gestão estratégica de pessoas, recrutamento, seleção e desenvolvimento.',
    isManager: true,
    status: 'Ativo',
  },
  {
    id: 3,
    name: 'Analista Financeiro Pleno',
    sector: 'Financeiro',
    description: 'Gestão de contas a pagar e receber, fluxo de caixa e relatórios financeiros.',
    isManager: false,
    status: 'Ativo',
  },
  {
    id: 4,
    name: 'Diretor de Tecnologia (CTO)',
    sector: 'Tecnologia',
    description: 'Liderança da estratégia tecnológica e gestão de todas as equipes de engenharia.',
    isManager: true,
    status: 'Ativo',
  },
  {
    id: 5,
    name: 'Assistente de Marketing',
    sector: 'Marketing',
    description: 'Apoio em campanhas, redes sociais e criação de conteúdo básico.',
    isManager: false,
    status: 'Inativo',
  },
]

export default function CargosTab() {
  const [cargos, setCargos] = useState(initialCargos)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    sector: '',
    description: '',
    isManager: false,
    status: 'Ativo',
  })

  const filtered = cargos.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.sector.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const openDialog = (cargo?: (typeof initialCargos)[0]) => {
    if (cargo) {
      setEditingId(cargo.id)
      setFormData(cargo)
    } else {
      setEditingId(null)
      setFormData({ name: '', sector: '', description: '', isManager: false, status: 'Ativo' })
    }
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name || !formData.sector) return
    if (editingId) {
      setCargos(cargos.map((c) => (c.id === editingId ? { ...formData, id: editingId } : c)))
    } else {
      setCargos([...cargos, { ...formData, id: Date.now() }])
    }
    setIsDialogOpen(false)
  }

  const handleDelete = (id: number) => {
    setCargos(cargos.filter((c) => c.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6b7280]" />
          <Input
            placeholder="Buscar por cargo ou setor..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button
          onClick={() => openDialog()}
          className="bg-[#ea5543] hover:bg-[#ee725f] text-white w-full sm:w-auto transition-transform active:scale-[0.98]"
        >
          <Plus className="mr-2 h-4 w-4" /> Adicionar Cargo
        </Button>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#6b7280]">Nome</TableHead>
                <TableHead className="text-[#6b7280]">Setor</TableHead>
                <TableHead className="text-[#6b7280]">Descrição</TableHead>
                <TableHead className="text-[#6b7280]">É Gestor?</TableHead>
                <TableHead className="text-[#6b7280]">Status</TableHead>
                <TableHead className="text-right text-[#6b7280]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((cargo) => (
                <TableRow key={cargo.id} className="group hover:bg-muted/50 transition-colors">
                  <TableCell className="font-medium text-foreground">{cargo.name}</TableCell>
                  <TableCell className="text-[#6b7280]">{cargo.sector}</TableCell>
                  <TableCell
                    className="text-[#6b7280] max-w-[250px] truncate"
                    title={cargo.description}
                  >
                    {cargo.description}
                  </TableCell>
                  <TableCell>
                    {cargo.isManager ? (
                      <div className="flex items-center text-emerald-600 gap-1.5 text-sm font-medium">
                        <ShieldCheck className="w-4 h-4" /> Sim
                      </div>
                    ) : (
                      <div className="flex items-center text-[#6b7280] gap-1.5 text-sm">
                        <User className="w-4 h-4" /> Não
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {cargo.status === 'Ativo' ? (
                      <Badge className="bg-[#f9c3ad] text-[#ea5543] hover:bg-[#f9c3ad] border-none shadow-none">
                        Ativo
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[#6b7280] border-none shadow-none">
                        Inativo
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreVertical className="h-4 w-4 text-[#6b7280]" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="cursor-pointer"
                          onClick={() => openDialog(cargo)}
                        >
                          <Edit2 className="mr-2 h-4 w-4" /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer text-destructive focus:text-destructive"
                          onClick={() => handleDelete(cargo.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Deletar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-[#6b7280]">
                    Nenhum cargo encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editingId ? 'Editar Cargo' : 'Adicionar Cargo'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Nome</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Desenvolvedor Pleno"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Setor</Label>
              <Select
                value={formData.sector}
                onValueChange={(v) => setFormData({ ...formData, sector: v })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione um setor" />
                </SelectTrigger>
                <SelectContent>
                  {sectorsList.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Descrição</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descreva as responsabilidades e requisitos do cargo"
                className="resize-none focus-visible:ring-[#ea5543]"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-3">
                <Label className="text-[#6b7280]">É Cargo de Gestão?</Label>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.isManager}
                    onCheckedChange={(checked) => setFormData({ ...formData, isManager: checked })}
                    className="data-[state=checked]:bg-[#ea5543]"
                  />
                  <span className="text-sm font-medium text-[#6b7280]">
                    {formData.isManager ? 'Sim' : 'Não'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[#6b7280]">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v })}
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
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="text-[#6b7280]"
            >
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ee725f] text-white">
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
