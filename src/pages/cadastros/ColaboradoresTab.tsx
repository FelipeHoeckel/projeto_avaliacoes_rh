import { useState, useEffect, useMemo } from 'react'
import { Plus, Search, MoreVertical, Edit2, Trash2, Loader2 } from 'lucide-react'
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'

const isValidCPF = (cpf: string) => {
  cpf = cpf.replace(/[^\d]+/g, '')
  if (cpf.length !== 11 || !!cpf.match(/(\d)\1{10}/)) return false
  let sum = 0,
    rest
  for (let i = 1; i <= 9; i++) sum = sum + parseInt(cpf.substring(i - 1, i)) * (11 - i)
  rest = (sum * 10) % 11
  if (rest === 10 || rest === 11) rest = 0
  if (rest !== parseInt(cpf.substring(9, 10))) return false
  sum = 0
  for (let i = 1; i <= 10; i++) sum = sum + parseInt(cpf.substring(i - 1, i)) * (12 - i)
  rest = (sum * 10) % 11
  if (rest === 10 || rest === 11) rest = 0
  if (rest !== parseInt(cpf.substring(10, 11))) return false
  return true
}

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const applyPhoneMask = (value: string) => {
  let v = value.replace(/\D/g, '')
  if (v.length > 11) v = v.substring(0, 11)
  if (v.length > 10) return v.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3')
  if (v.length > 6) return v.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3')
  if (v.length > 2) return v.replace(/^(\d{2})(\d{0,5})$/, '($1) $2')
  return v
}

const applyCPFMask = (value: string) => {
  let v = value.replace(/\D/g, '')
  if (v.length > 11) v = v.substring(0, 11)
  if (v.length > 9) return `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}`
  if (v.length > 6) return `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6)}`
  if (v.length > 3) return `${v.slice(0, 3)}.${v.slice(3)}`
  return v
}

const getAvatarSeed = (id: string, name: string) => {
  if (!id) return 1
  let hash = 0
  for (let i = 0; i < id.length; i++) hash += id.charCodeAt(i)
  return (hash % 50) + 1
}

type FormData = {
  id?: string
  nome: string
  cpf: string
  email: string
  telefone: string
  cargo_id: string
  setor_id: string
}

const emptyForm: FormData = {
  nome: '',
  cpf: '',
  email: '',
  telefone: '',
  cargo_id: '',
  setor_id: '',
}

export default function ColaboradoresTab() {
  const { toast } = useToast()
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [cargos, setCargos] = useState<any[]>([])
  const [setores, setSetores] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterCargo, setFilterCargo] = useState('Todos')
  const [filterSetor, setFilterSetor] = useState('Todos')

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState<FormData>(emptyForm)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [colaboradorToDelete, setColaboradorToDelete] = useState<any>(null)

  const fetchData = async () => {
    setLoading(true)
    const [resColab, resCargos, resSetores] = await Promise.all([
      supabase
        .from('colaboradores')
        .select('*, descritivos_funcao(id, nome), setores(id, nome)')
        .order('nome'),
      supabase.from('descritivos_funcao').select('id, nome').eq('ativo', true).order('nome'),
      supabase.from('setores').select('id, nome').eq('ativo', true).order('nome'),
    ])

    if (resColab.error) {
      toast({
        title: 'Erro',
        description: 'Falha ao carregar colaboradores.',
        variant: 'destructive',
      })
    } else {
      setColaboradores(resColab.data || [])
    }
    if (resCargos.data) setCargos(resCargos.data)
    if (resSetores.data) setSetores(resSetores.data)

    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filtered = useMemo(() => {
    return colaboradores.filter((c) => {
      const search = searchTerm.toLowerCase()
      const matchSearch =
        c.nome.toLowerCase().includes(search) ||
        (c.email || '').toLowerCase().includes(search) ||
        (c.cpf || '').replace(/\D/g, '').includes(search.replace(/\D/g, ''))

      const matchCargo = filterCargo === 'Todos' || c.cargo_id === filterCargo
      const matchSetor = filterSetor === 'Todos' || c.setor_id === filterSetor

      return matchSearch && matchCargo && matchSetor
    })
  }, [colaboradores, searchTerm, filterCargo, filterSetor])

  const openDialog = (colab?: any) => {
    if (colab) {
      setFormData({
        id: colab.id,
        nome: colab.nome,
        cpf: colab.cpf || '',
        email: colab.email || '',
        telefone: colab.telefone || '',
        cargo_id: colab.cargo_id || '',
        setor_id: colab.setor_id || '',
      })
    } else {
      setFormData({ ...emptyForm })
    }
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    const rawCpf = formData.cpf.replace(/\D/g, '')

    if (!formData.nome.trim()) {
      toast({ title: 'Atenção', description: 'O Nome é obrigatório.', variant: 'destructive' })
      return
    }
    if (!rawCpf) {
      toast({ title: 'Atenção', description: 'O CPF é obrigatório.', variant: 'destructive' })
      return
    }
    if (!isValidCPF(rawCpf)) {
      toast({ title: 'Atenção', description: 'CPF com formato inválido.', variant: 'destructive' })
      return
    }
    if (formData.email && !isValidEmail(formData.email)) {
      toast({
        title: 'Atenção',
        description: 'E-mail com formato inválido.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)

    let query = supabase.from('colaboradores').select('id').eq('cpf', rawCpf)
    if (formData.id) {
      query = query.neq('id', formData.id)
    }
    const { data: existing } = await query.maybeSingle()

    if (existing) {
      toast({
        title: 'Atenção',
        description: 'Já existe um colaborador cadastrado com este CPF.',
        variant: 'destructive',
      })
      setSaving(false)
      return
    }

    const payload = {
      nome: formData.nome.trim(),
      cpf: rawCpf,
      email: formData.email?.trim() || null,
      telefone: formData.telefone?.replace(/\D/g, '') || null,
      cargo_id: formData.cargo_id || null,
      setor_id: formData.setor_id || null,
    }

    let err = null
    if (formData.id) {
      const { error } = await supabase.from('colaboradores').update(payload).eq('id', formData.id)
      err = error
    } else {
      const { error } = await supabase.from('colaboradores').insert([payload])
      err = error
    }

    if (err) {
      toast({
        title: 'Erro',
        description: 'Falha ao salvar colaborador.',
        variant: 'destructive',
      })
    } else {
      toast({ title: 'Sucesso', description: 'Colaborador salvo com sucesso.' })
      setIsDialogOpen(false)
      fetchData()
    }
    setSaving(false)
  }

  const requestDelete = (colab: any) => {
    setColaboradorToDelete(colab)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!colaboradorToDelete?.id) return
    setSaving(true)
    const { error } = await supabase.from('colaboradores').delete().eq('id', colaboradorToDelete.id)

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o colaborador.',
        variant: 'destructive',
      })
    } else {
      toast({ title: 'Removido', description: 'Colaborador excluído com sucesso.' })
      fetchData()
    }
    setSaving(false)
    setIsDeleteDialogOpen(false)
    setColaboradorToDelete(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row justify-between gap-4">
        <div className="flex flex-col sm:flex-row flex-1 gap-4">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6b7280]" />
            <Input
              placeholder="Buscar por nome, e-mail ou CPF..."
              className="pl-9 focus-visible:ring-[#ea5543]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={filterSetor} onValueChange={setFilterSetor}>
            <SelectTrigger className="w-full sm:w-[180px] focus:ring-[#ea5543]">
              <SelectValue placeholder="Setor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Setores</SelectItem>
              {setores.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterCargo} onValueChange={setFilterCargo}>
            <SelectTrigger className="w-full sm:w-[220px] focus:ring-[#ea5543]">
              <SelectValue placeholder="Cargo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Cargos</SelectItem>
              {cargos.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={() => openDialog()}
          className="bg-[#ea5543] hover:bg-[#ee725f] text-white w-full lg:w-auto transition-transform active:scale-[0.98]"
        >
          <Plus className="mr-2 h-4 w-4" /> Novo Colaborador
        </Button>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table className="min-w-[1000px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[#6b7280]">Nome</TableHead>
                <TableHead className="text-[#6b7280]">CPF</TableHead>
                <TableHead className="text-[#6b7280]">E-mail</TableHead>
                <TableHead className="text-[#6b7280]">Telefone</TableHead>
                <TableHead className="text-[#6b7280]">Cargo</TableHead>
                <TableHead className="text-[#6b7280]">Setor</TableHead>
                <TableHead className="text-right text-[#6b7280]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground gap-2">
                      <Loader2 className="h-6 w-6 animate-spin text-[#ea5543]" />
                      <span>Carregando colaboradores...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-[#6b7280]">
                    Nenhum colaborador encontrado com os filtros atuais.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((emp) => (
                  <TableRow key={emp.id} className="group hover:bg-muted/50 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-muted">
                          <AvatarImage
                            src={`https://img.usecurling.com/ppl/thumbnail?seed=${getAvatarSeed(emp.id, emp.nome)}`}
                            alt={emp.nome}
                          />
                          <AvatarFallback>{emp.nome.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">{emp.nome}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[#6b7280]">
                      {emp.cpf ? applyCPFMask(emp.cpf) : '-'}
                    </TableCell>
                    <TableCell className="text-[#6b7280]">{emp.email || '-'}</TableCell>
                    <TableCell className="text-[#6b7280]">
                      {emp.telefone ? applyPhoneMask(emp.telefone) : '-'}
                    </TableCell>
                    <TableCell>
                      {emp.descritivos_funcao?.nome ? (
                        <Badge
                          variant="outline"
                          className="font-normal text-[#ea5543] border-[#f9c3ad]/50 bg-[#f9c3ad]/10"
                        >
                          {emp.descritivos_funcao.nome}
                        </Badge>
                      ) : (
                        <span className="text-[#6b7280] text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium text-foreground">
                        {emp.setores?.nome || '-'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#f9c3ad]/20 hover:text-[#ea5543]"
                          >
                            <MoreVertical className="h-4 w-4 text-[#6b7280]" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => openDialog(emp)}
                          >
                            <Edit2 className="mr-2 h-4 w-4 text-muted-foreground" /> Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                            onClick={() => requestDelete(emp)}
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

      <Dialog open={isDialogOpen} onOpenChange={(open) => !saving && setIsDialogOpen(open)}>
        <DialogContent className="sm:max-w-[650px] border-[#ea5543]/20 shadow-lg p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-4 border-b border-[#f9c3ad]/30 bg-background">
            <DialogTitle className="text-xl flex items-center gap-2 text-foreground">
              <div className="w-1.5 h-6 bg-[#ea5543] rounded-sm" />
              {formData.id ? 'Editar Colaborador' : 'Novo Colaborador'}
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 overflow-y-auto max-h-[70vh] bg-background">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2 md:col-span-2">
                <Label className="text-[#6b7280]">
                  Nome Completo <span className="text-[#ea5543]">*</span>
                </Label>
                <Input
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Ex: Carlos Eduardo"
                  className="focus-visible:ring-[#ea5543]"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[#6b7280]">
                  CPF <span className="text-[#ea5543]">*</span>
                </Label>
                <Input
                  value={formData.cpf}
                  onChange={(e) => setFormData({ ...formData, cpf: applyCPFMask(e.target.value) })}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="focus-visible:ring-[#ea5543]"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[#6b7280]">Telefone</Label>
                <Input
                  value={formData.telefone}
                  onChange={(e) =>
                    setFormData({ ...formData, telefone: applyPhoneMask(e.target.value) })
                  }
                  placeholder="(00) 00000-0000"
                  maxLength={15}
                  className="focus-visible:ring-[#ea5543]"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-[#6b7280]">E-mail</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="nome@empresa.com"
                  className="focus-visible:ring-[#ea5543]"
                />
              </div>

              <div className="space-y-2 border-t border-[#f9c3ad]/30 pt-4 md:col-span-2">
                <Label className="text-lg font-semibold text-foreground">Alocação Atual</Label>
              </div>

              <div className="space-y-2">
                <Label className="text-[#6b7280]">Cargo</Label>
                <Select
                  value={formData.cargo_id || 'none'}
                  onValueChange={(v) =>
                    setFormData({ ...formData, cargo_id: v === 'none' ? '' : v })
                  }
                >
                  <SelectTrigger className="focus:ring-[#ea5543]">
                    <SelectValue placeholder="Selecione um cargo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sem cargo definido</SelectItem>
                    {cargos.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[#6b7280]">Setor</Label>
                <Select
                  value={formData.setor_id || 'none'}
                  onValueChange={(v) =>
                    setFormData({ ...formData, setor_id: v === 'none' ? '' : v })
                  }
                >
                  <SelectTrigger className="focus:ring-[#ea5543]">
                    <SelectValue placeholder="Selecione um setor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sem setor definido</SelectItem>
                    {setores.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter className="p-6 pt-4 border-t border-[#f9c3ad]/30 bg-muted/10">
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
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {formData.id ? 'Salvar Alterações' : 'Cadastrar Colaborador'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Colaborador</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{colaboradorToDelete?.nome}</strong> do
              sistema? Esta ação removerá os dados definitivamente e não pode ser desfeita.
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
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
