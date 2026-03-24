import { useState, useEffect, useMemo } from 'react'
import { Plus, Search, MoreVertical, Edit2, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { supabase } from '@/lib/supabase/client'

export type Sector = {
  id: string
  nome: string
  setor_pai_id: string | null
  gestor_id: string | null
  ativo: boolean
  created_at?: string
  gestor?: { nome: string } | null
}

// Keeping a dummy export to avoid breaking ColaboradoresTab before it is updated
export const initialSectors: any[] = []

export default function SetoresTab() {
  const { toast } = useToast()
  const [sectors, setSectors] = useState<Sector[]>([])
  const [gestores, setGestores] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterAtivo, setFilterAtivo] = useState('Todos')
  const [filterPai, setFilterPai] = useState('Todos')

  // Dialogs State
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [sectorToDelete, setSectorToDelete] = useState<Sector | null>(null)

  // Form State
  const [formData, setFormData] = useState<Partial<Sector>>({
    nome: '',
    setor_pai_id: null,
    gestor_id: null,
    ativo: true,
  })

  const fetchSectors = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('setores')
      .select('*, gestor:colaboradores!setores_gestor_id_fkey(nome)')
      .order('nome')

    if (error) {
      toast({
        title: 'Erro de Conexão',
        description: 'Não foi possível carregar a lista de setores.',
        variant: 'destructive',
      })
    } else {
      setSectors(data || [])
    }
    setLoading(false)
  }

  const fetchGestores = async () => {
    const { data } = await supabase
      .from('colaboradores')
      .select('id, nome')
      .eq('eh_gestor', true)
      .order('nome')
    if (data) setGestores(data)
  }

  useEffect(() => {
    fetchSectors()
    fetchGestores()
  }, [])

  const filtered = useMemo(() => {
    return sectors.filter((s) => {
      const matchName = s.nome.toLowerCase().includes(searchTerm.toLowerCase())
      const matchAtivo =
        filterAtivo === 'Todos' ? true : filterAtivo === 'Ativo' ? s.ativo : !s.ativo
      const matchPai =
        filterPai === 'Todos'
          ? true
          : filterPai === 'Nenhum'
            ? s.setor_pai_id === null
            : s.setor_pai_id === filterPai
      return matchName && matchAtivo && matchPai
    })
  }, [sectors, searchTerm, filterAtivo, filterPai])

  // Get distinct parent options based on current available sectors
  const parentOptions = useMemo(() => {
    return sectors.filter((s) => s.id !== formData.id) // Cannot be parent of itself
  }, [sectors, formData.id])

  const openDialog = (sector?: Sector) => {
    if (sector) {
      setFormData({
        id: sector.id,
        nome: sector.nome,
        setor_pai_id: sector.setor_pai_id,
        gestor_id: sector.gestor_id,
        ativo: sector.ativo,
      })
    } else {
      setFormData({ nome: '', setor_pai_id: null, gestor_id: null, ativo: true })
    }
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.nome || formData.nome.trim() === '') {
      toast({
        title: 'Atenção',
        description: 'O nome do setor é obrigatório.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)

    // Validação: Verificar se o gestor já é responsável por outro setor
    if (formData.gestor_id) {
      let query = supabase.from('setores').select('id').eq('gestor_id', formData.gestor_id)

      if (formData.id) {
        query = query.neq('id', formData.id)
      }

      const { data: existingSectors, error: checkError } = await query

      if (checkError) {
        toast({ title: 'Erro', description: 'Falha ao validar gestor.', variant: 'destructive' })
        setSaving(false)
        return
      }

      if (existingSectors && existingSectors.length > 0) {
        toast({
          title: 'Atenção',
          description:
            'Este gestor já é responsável por outro setor. Um gestor pode ser responsável por apenas um setor.',
          className: 'bg-[#ea5543] text-white border-none',
        })
        setSaving(false)
        return
      }
    }

    const payload = {
      nome: formData.nome.trim(),
      setor_pai_id: formData.setor_pai_id,
      gestor_id: formData.gestor_id,
      ativo: formData.ativo !== undefined ? formData.ativo : true,
    }

    if (formData.id) {
      const { error } = await supabase.from('setores').update(payload).eq('id', formData.id)

      if (error) {
        toast({ title: 'Erro', description: 'Falha ao atualizar o setor.', variant: 'destructive' })
      } else {
        toast({ title: 'Sucesso', description: 'O setor foi atualizado.' })
        fetchSectors()
        setIsDialogOpen(false)
      }
    } else {
      const { error } = await supabase.from('setores').insert([payload])

      if (error) {
        toast({ title: 'Erro', description: 'Falha ao adicionar o setor.', variant: 'destructive' })
      } else {
        toast({ title: 'Sucesso', description: 'Novo setor cadastrado com sucesso.' })
        fetchSectors()
        setIsDialogOpen(false)
      }
    }
    setSaving(false)
  }

  const requestDelete = (sector: Sector) => {
    setSectorToDelete(sector)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!sectorToDelete) return

    // Business rule: Prevent deletion if sector has children
    const hasChildren = sectors.some((s) => s.setor_pai_id === sectorToDelete.id)
    if (hasChildren) {
      toast({
        title: 'Exclusão Bloqueada',
        description:
          'Não é possível excluir um setor que possui áreas (setores filhos) vinculadas. Realoque as áreas antes de excluir.',
        variant: 'destructive',
      })
      setIsDeleteDialogOpen(false)
      setSectorToDelete(null)
      return
    }

    setSaving(true)
    const { error } = await supabase.from('setores').delete().eq('id', sectorToDelete.id)

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o setor.',
        variant: 'destructive',
      })
    } else {
      toast({ title: 'Removido', description: 'O setor foi excluído com sucesso.' })
      fetchSectors()
    }

    setSaving(false)
    setIsDeleteDialogOpen(false)
    setSectorToDelete(null)
  }

  const getParentName = (parentId: string | null) => {
    if (!parentId) return '-'
    const parent = sectors.find((s) => s.id === parentId)
    return parent ? parent.nome : '-'
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col xl:flex-row justify-between gap-4">
        <div className="flex flex-col sm:flex-row flex-1 gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6b7280]" />
            <Input
              placeholder="Buscar setor pelo nome..."
              className="pl-9 focus-visible:ring-[#ea5543]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={filterAtivo} onValueChange={setFilterAtivo}>
            <SelectTrigger className="w-full sm:w-[150px] focus:ring-[#ea5543]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Status</SelectItem>
              <SelectItem value="Ativo">Apenas Ativos</SelectItem>
              <SelectItem value="Inativo">Apenas Inativos</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterPai} onValueChange={setFilterPai}>
            <SelectTrigger className="w-full sm:w-[220px] focus:ring-[#ea5543]">
              <SelectValue placeholder="Setor Pai" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Qualquer Hierarquia</SelectItem>
              <SelectItem value="Nenhum">Setores Principais (Sem pai)</SelectItem>
              {sectors.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  Filhos de: {s.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={() => openDialog()}
          className="bg-[#ea5543] hover:bg-[#ee725f] text-white w-full xl:w-auto transition-transform active:scale-[0.98] shrink-0"
        >
          <Plus className="mr-2 h-4 w-4" /> Novo Setor
        </Button>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[#6b7280]">Nome do Setor</TableHead>
                <TableHead className="text-[#6b7280]">Pertence a (Setor Pai)</TableHead>
                <TableHead className="text-[#6b7280]">Gestor Responsável</TableHead>
                <TableHead className="text-[#6b7280] w-[150px]">Status</TableHead>
                <TableHead className="text-right text-[#6b7280] w-[100px]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground gap-2">
                      <Loader2 className="h-6 w-6 animate-spin text-[#ea5543]" />
                      <span>Carregando setores...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-[#6b7280]">
                    Nenhum setor encontrado com os filtros atuais.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((sector) => (
                  <TableRow key={sector.id} className="group hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium text-foreground">{sector.nome}</TableCell>
                    <TableCell className="text-[#6b7280]">
                      {getParentName(sector.setor_pai_id)}
                    </TableCell>
                    <TableCell className="text-[#6b7280]">{sector.gestor?.nome || '-'}</TableCell>
                    <TableCell>
                      {sector.ativo ? (
                        <Badge className="bg-[#f9c3ad] text-[#ea5543] hover:bg-[#f9c3ad] border-none shadow-none">
                          Ativo
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="text-[#6b7280] border-none shadow-none"
                        >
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
                            <Edit2 className="mr-2 h-4 w-4 text-muted-foreground" /> Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                            onClick={() => requestDelete(sector)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <div className="w-1.5 h-6 bg-[#ea5543] rounded-sm" />
              {formData.id ? 'Editar Setor' : 'Adicionar Setor'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label className="text-[#6b7280]">
                Nome do Setor <span className="text-[#ea5543]">*</span>
              </Label>
              <Input
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: Desenvolvimento"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[#6b7280]">Pertence a (Setor Pai)</Label>
              <Select
                value={formData.setor_pai_id || 'none'}
                onValueChange={(v) =>
                  setFormData({ ...formData, setor_pai_id: v === 'none' ? null : v })
                }
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione a hierarquia (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum (Setor Principal)</SelectItem>
                  {parentOptions.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Deixe "Nenhum" se este for um departamento principal.
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-[#6b7280]">Gestor Responsável</Label>
              <Select
                value={formData.gestor_id || 'none'}
                onValueChange={(v) =>
                  setFormData({ ...formData, gestor_id: v === 'none' ? null : v })
                }
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione um gestor (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum</SelectItem>
                  {gestores.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <Switch
                id="ativo"
                checked={formData.ativo}
                onCheckedChange={(checked) => setFormData({ ...formData, ativo: checked })}
                className="data-[state=checked]:bg-[#ea5543]"
              />
              <Label htmlFor="ativo" className="text-sm font-medium cursor-pointer">
                Setor Ativo no sistema
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={saving}
              className="text-[#6b7280] hover:bg-[#f9c3ad]/20 hover:text-[#ea5543] border-transparent"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {formData.id ? 'Salvar Alterações' : 'Cadastrar Setor'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Setor</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o setor <strong>{sectorToDelete?.nome}</strong>? Esta
              ação removerá o registro do banco de dados e não poderá ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={saving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Sim, excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
