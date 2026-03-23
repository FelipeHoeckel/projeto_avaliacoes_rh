import { useState } from 'react'
import { Plus, Search, MoreVertical, Edit2, Trash2 } from 'lucide-react'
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
import { useToast } from '@/hooks/use-toast'

export type Sector = {
  id: string
  name: string
  description: string
  manager: string
  status: string
  parentId: string | null
}

const managers = ['Ana Souza', 'Roberto Almeida', 'Carlos Eduardo', 'Mariana Costa']

export const initialSectors: Sector[] = [
  {
    id: 'sec-1',
    name: 'Tecnologia',
    description: 'Desenvolvimento de sistemas e infraestrutura de TI.',
    manager: 'Roberto Almeida',
    status: 'Ativo',
    parentId: null,
  },
  {
    id: 'sec-2',
    name: 'Recursos Humanos',
    description: 'Gestão de pessoas, recrutamento e desenvolvimento.',
    manager: 'Mariana Costa',
    status: 'Ativo',
    parentId: null,
  },
  {
    id: 'sec-3',
    name: 'Financeiro',
    description: 'Gestão de recursos financeiros, contas a pagar e receber.',
    manager: 'Ana Souza',
    status: 'Ativo',
    parentId: null,
  },
  {
    id: 'sec-4',
    name: 'Produto',
    description: 'Gestão do ciclo de vida dos produtos e design de experiências.',
    manager: 'Carlos Eduardo',
    status: 'Ativo',
    parentId: null,
  },
  {
    id: 'sec-5',
    name: 'Vendas',
    description: 'Gestão de contas e novos negócios.',
    manager: 'Ana Souza',
    status: 'Ativo',
    parentId: null,
  },
]

export default function SetoresTab() {
  const { toast } = useToast()
  const [sectors, setSectors] = useState<Sector[]>(initialSectors)
  const [searchTerm, setSearchTerm] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<{
    name: string
    description: string
    manager: string
    status: string
    parentId: string | null
  }>({
    name: '',
    description: '',
    manager: '',
    status: 'Ativo',
    parentId: null,
  })

  const filtered = sectors.filter((s) => s.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const openDialog = (sector?: Sector) => {
    if (sector) {
      setEditingId(sector.id)
      setFormData({
        name: sector.name,
        description: sector.description,
        manager: sector.manager,
        status: sector.status,
        parentId: sector.parentId,
      })
    } else {
      setEditingId(null)
      setFormData({ name: '', description: '', manager: '', status: 'Ativo', parentId: null })
    }
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name) return
    if (editingId) {
      setSectors(sectors.map((s) => (s.id === editingId ? { ...formData, id: editingId } : s)))
      toast({
        title: 'Setor atualizado',
        description: 'As informações do setor foram salvas com sucesso.',
      })
    } else {
      setSectors([...sectors, { ...formData, id: `sec-${Date.now()}` }])
      toast({
        title: 'Setor adicionado',
        description: 'O novo setor foi cadastrado com sucesso.',
      })
    }
    setIsDialogOpen(false)
  }

  const handleDelete = (id: string) => {
    setSectors(sectors.filter((s) => s.id !== id))
    toast({
      title: 'Setor removido',
      description: 'O setor foi excluído com sucesso.',
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6b7280]" />
          <Input
            placeholder="Buscar setor..."
            className="pl-9 focus-visible:ring-[#ea5543]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button
          onClick={() => openDialog()}
          className="bg-[#ea5543] hover:bg-[#ee725f] text-white w-full sm:w-auto transition-transform active:scale-[0.98]"
        >
          <Plus className="mr-2 h-4 w-4" /> Adicionar Setor
        </Button>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#6b7280]">Nome</TableHead>
                <TableHead className="text-[#6b7280]">Descrição</TableHead>
                <TableHead className="text-[#6b7280]">Gestor Responsável</TableHead>
                <TableHead className="text-[#6b7280]">Setor Pai</TableHead>
                <TableHead className="text-[#6b7280]">Status</TableHead>
                <TableHead className="text-right text-[#6b7280]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((sector) => (
                <TableRow key={sector.id} className="group hover:bg-muted/50 transition-colors">
                  <TableCell className="font-medium">{sector.name}</TableCell>
                  <TableCell
                    className="text-[#6b7280] max-w-[200px] truncate"
                    title={sector.description}
                  >
                    {sector.description}
                  </TableCell>
                  <TableCell>{sector.manager}</TableCell>
                  <TableCell className="text-[#6b7280]">
                    {sector.parentId
                      ? sectors.find((s) => s.id === sector.parentId)?.name || '-'
                      : '-'}
                  </TableCell>
                  <TableCell>
                    {sector.status === 'Ativo' ? (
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
                          className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#f9c3ad]/20 hover:text-[#ea5543]"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="cursor-pointer"
                          onClick={() => openDialog(sector)}
                        >
                          <Edit2 className="mr-2 h-4 w-4" /> Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer text-destructive focus:text-destructive"
                          onClick={() => handleDelete(sector.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-[#6b7280]">
                    Nenhum setor encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editingId ? 'Editar Setor' : 'Adicionar Setor'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Nome</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Marketing"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Descrição</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descreva as responsabilidades do setor"
                className="resize-none focus-visible:ring-[#ea5543]"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Gestor Responsável</Label>
              <Select
                value={formData.manager}
                onValueChange={(v) => setFormData({ ...formData, manager: v })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione um gestor" />
                </SelectTrigger>
                <SelectContent>
                  {managers.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Setor Pai (Opcional)</Label>
              <Select
                value={formData.parentId || 'none'}
                onValueChange={(v) =>
                  setFormData({ ...formData, parentId: v === 'none' ? null : v })
                }
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione um setor pai" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum</SelectItem>
                  {sectors
                    .filter((s) => s.status === 'Ativo' && s.id !== editingId)
                    .map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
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
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="text-[#6b7280] hover:bg-[#f9c3ad]/20 hover:text-[#ea5543] border-transparent"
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
