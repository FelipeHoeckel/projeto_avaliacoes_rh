import { useState, useEffect, useMemo } from 'react'
import {
  Plus,
  Search,
  MoreVertical,
  Edit2,
  Trash2,
  Loader2,
  Briefcase,
  ListChecks,
} from 'lucide-react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '-'
  const [y, m, d] = dateStr.split('-')
  return `${d}/${m}/${y}`
}

type ColabCriterion = {
  id?: string
  titulo: string
  dimensao_id: string
  dimensoes_avaliacao?: { nome: string }
}

type FormData = {
  id?: string
  nome: string
  cpf: string
  email: string
  telefone: string
  cargo_id: string
  setor_id: string
  criterios_avaliacao: ColabCriterion[]
}

const emptyForm: FormData = {
  nome: '',
  cpf: '',
  email: '',
  telefone: '',
  cargo_id: '',
  setor_id: '',
  criterios_avaliacao: [],
}

type Contract = {
  id?: string
  colaborador_id?: string
  data_contratacao: string
  data_desligamento: string | null
}

type CargoHistory = {
  id?: string
  colaborador_id?: string
  descritivo_funcao_id: string
  data_ingresso: string
  descritivos_funcao?: { nome: string }
}

type SetorHistory = {
  id?: string
  colaborador_id?: string
  setor_id: string
  data_ingresso: string
  setores?: { nome: string }
}

export default function ColaboradoresTab() {
  const { toast } = useToast()
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [cargos, setCargos] = useState<any[]>([])
  const [setores, setSetores] = useState<any[]>([])
  const [dimensions, setDimensions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterCargo, setFilterCargo] = useState('Todos')
  const [filterSetor, setFilterSetor] = useState('Todos')

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('details')
  const [formData, setFormData] = useState<FormData>(emptyForm)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [colaboradorToDelete, setColaboradorToDelete] = useState<any>(null)

  // Criteria State
  const [isCritDialogOpen, setIsCritDialogOpen] = useState(false)
  const [critFormData, setCritFormData] = useState<ColabCriterion>({ titulo: '', dimensao_id: '' })
  const [critToDelete, setCritToDelete] = useState<string | null>(null)
  const [deletedCriteriaIds, setDeletedCriteriaIds] = useState<string[]>([])

  // Contracts State
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loadingContracts, setLoadingContracts] = useState(false)
  const [isContractDialogOpen, setIsContractDialogOpen] = useState(false)
  const [contractFormData, setContractFormData] = useState<Partial<Contract>>({})
  const [contractToDelete, setContractToDelete] = useState<string | null>(null)

  // Cargo History State
  const [cargoHistories, setCargoHistories] = useState<CargoHistory[]>([])
  const [loadingCargoHist, setLoadingCargoHist] = useState(false)
  const [isCargoHistDialogOpen, setIsCargoHistDialogOpen] = useState(false)
  const [cargoHistFormData, setCargoHistFormData] = useState<Partial<CargoHistory>>({})
  const [cargoHistToDelete, setCargoHistToDelete] = useState<string | null>(null)

  // Setor History State
  const [setorHistories, setSetorHistories] = useState<SetorHistory[]>([])
  const [loadingSetorHist, setLoadingSetorHist] = useState(false)
  const [isSetorHistDialogOpen, setIsSetorHistDialogOpen] = useState(false)
  const [setorHistFormData, setSetorHistFormData] = useState<Partial<SetorHistory>>({})
  const [setorHistToDelete, setSetorHistToDelete] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    const [resColab, resCargos, resSetores, resDim] = await Promise.all([
      supabase
        .from('colaboradores')
        .select(
          '*, descritivos_funcao(id, nome), setores(id, nome), criterios_avaliacao_colaborador(*, dimensoes_avaliacao(nome))',
        )
        .order('nome'),
      supabase.from('descritivos_funcao').select('id, nome').eq('ativo', true).order('nome'),
      supabase.from('setores').select('id, nome').eq('ativo', true).order('nome'),
      supabase.from('dimensoes_avaliacao').select('id, nome').eq('ativo', true).order('nome'),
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
    if (resDim.data) setDimensions(resDim.data)

    setLoading(false)
  }

  const loadAllHistories = async (colaboradorId: string) => {
    // Contracts
    setLoadingContracts(true)
    const { data: dContracts } = await supabase
      .from('historico_contratos')
      .select('*')
      .eq('colaborador_id', colaboradorId)
      .order('data_contratacao', { ascending: false })
    if (dContracts) setContracts(dContracts)
    setLoadingContracts(false)

    // Cargos
    setLoadingCargoHist(true)
    const { data: dCargos } = await supabase
      .from('historico_cargos')
      .select('*, descritivos_funcao(nome)')
      .eq('colaborador_id', colaboradorId)
      .order('data_ingresso', { ascending: false })
    if (dCargos) setCargoHistories(dCargos)
    setLoadingCargoHist(false)

    // Setores
    setLoadingSetorHist(true)
    const { data: dSetores } = await supabase
      .from('historico_setores')
      .select('*, setores(nome)')
      .eq('colaborador_id', colaboradorId)
      .order('data_ingresso', { ascending: false })
    if (dSetores) setSetorHistories(dSetores)
    setLoadingSetorHist(false)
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
    setActiveTab('details')
    if (colab) {
      setFormData({
        id: colab.id,
        nome: colab.nome,
        cpf: colab.cpf || '',
        email: colab.email || '',
        telefone: colab.telefone || '',
        cargo_id: colab.cargo_id || '',
        setor_id: colab.setor_id || '',
        criterios_avaliacao: colab.criterios_avaliacao_colaborador || [],
      })
      loadAllHistories(colab.id)
    } else {
      setFormData({ ...emptyForm })
      setContracts([])
      setCargoHistories([])
      setSetorHistories([])
    }
    setDeletedCriteriaIds([])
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

    let colabId = formData.id
    let err = null

    if (colabId) {
      const { error } = await supabase.from('colaboradores').update(payload).eq('id', colabId)
      err = error
    } else {
      const { data, error } = await supabase
        .from('colaboradores')
        .insert([payload])
        .select('id')
        .single()
      err = error
      if (data) colabId = data.id
    }

    if (err) {
      toast({
        title: 'Erro',
        description: 'Falha ao salvar colaborador.',
        variant: 'destructive',
      })
    } else if (colabId) {
      // Save criteria
      if (deletedCriteriaIds.length > 0) {
        await supabase.from('criterios_avaliacao_colaborador').delete().in('id', deletedCriteriaIds)
      }

      const toInsert = formData.criterios_avaliacao
        .filter((c) => !c.id || c.id.startsWith('new-'))
        .map((c) => ({
          titulo: c.titulo,
          dimensao_id: c.dimensao_id,
          colaborador_id: colabId,
        }))

      const toUpdate = formData.criterios_avaliacao
        .filter((c) => c.id && !c.id.startsWith('new-'))
        .map((c) => ({
          id: c.id,
          titulo: c.titulo,
          dimensao_id: c.dimensao_id,
          colaborador_id: colabId,
        }))

      if (toInsert.length > 0)
        await supabase.from('criterios_avaliacao_colaborador').insert(toInsert)
      if (toUpdate.length > 0)
        await supabase.from('criterios_avaliacao_colaborador').upsert(toUpdate)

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

  // Criteria Methods
  const handleSaveCrit = () => {
    if (!critFormData.titulo || !critFormData.dimensao_id) {
      toast({
        title: 'Atenção',
        description: 'Preencha todos os campos do critério.',
        variant: 'destructive',
      })
      return
    }

    const selectedDim = dimensions.find((d) => d.id === critFormData.dimensao_id)

    const newCrit = {
      ...critFormData,
      id: critFormData.id || `new-${Date.now()}`,
      dimensoes_avaliacao: selectedDim ? { nome: selectedDim.nome } : undefined,
    }

    if (critFormData.id) {
      setFormData((prev) => ({
        ...prev,
        criterios_avaliacao: prev.criterios_avaliacao.map((c) =>
          c.id === critFormData.id ? newCrit : c,
        ),
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        criterios_avaliacao: [...prev.criterios_avaliacao, newCrit],
      }))
    }
    setIsCritDialogOpen(false)
  }

  const confirmDeleteCrit = () => {
    if (critToDelete) {
      if (!critToDelete.startsWith('new-')) {
        setDeletedCriteriaIds((prev) => [...prev, critToDelete])
      }
      setFormData((prev) => ({
        ...prev,
        criterios_avaliacao: prev.criterios_avaliacao.filter((c) => c.id !== critToDelete),
      }))
    }
    setCritToDelete(null)
  }

  // Contract Methods
  const handleSaveContract = async () => {
    if (!contractFormData.data_contratacao) {
      toast({
        title: 'Atenção',
        description: 'Data de Contratação é obrigatória.',
        variant: 'destructive',
      })
      return
    }
    if (
      contractFormData.data_desligamento &&
      contractFormData.data_contratacao > contractFormData.data_desligamento
    ) {
      toast({
        title: 'Atenção',
        description: 'A Data de Contratação não pode ser posterior à Data de Desligamento.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    const payload = {
      colaborador_id: formData.id!,
      data_contratacao: contractFormData.data_contratacao,
      data_desligamento: contractFormData.data_desligamento || null,
    }

    if (contractFormData.id) {
      const { error } = await supabase
        .from('historico_contratos')
        .update(payload)
        .eq('id', contractFormData.id)
      if (error)
        toast({ title: 'Erro', description: 'Falha ao atualizar.', variant: 'destructive' })
      else toast({ title: 'Sucesso', description: 'Contrato atualizado com sucesso.' })
    } else {
      const { error } = await supabase.from('historico_contratos').insert([payload])
      if (error)
        toast({ title: 'Erro', description: 'Falha ao adicionar.', variant: 'destructive' })
      else toast({ title: 'Sucesso', description: 'Novo contrato registrado com sucesso.' })
    }
    setIsContractDialogOpen(false)
    loadAllHistories(formData.id!)
    setSaving(false)
  }

  const confirmDeleteContract = async () => {
    if (!contractToDelete) return
    setSaving(true)
    const { error } = await supabase.from('historico_contratos').delete().eq('id', contractToDelete)
    if (error) toast({ title: 'Erro', description: 'Falha ao excluir.', variant: 'destructive' })
    else toast({ title: 'Removido', description: 'Contrato removido com sucesso.' })
    loadAllHistories(formData.id!)
    setSaving(false)
    setContractToDelete(null)
  }

  // Cargo Methods
  const handleSaveCargoHist = async () => {
    if (!cargoHistFormData.data_ingresso || !cargoHistFormData.descritivo_funcao_id) {
      toast({
        title: 'Atenção',
        description: 'Data de Ingresso e Cargo são obrigatórios.',
        variant: 'destructive',
      })
      return
    }
    setSaving(true)
    const payload = {
      colaborador_id: formData.id!,
      data_ingresso: cargoHistFormData.data_ingresso,
      descritivo_funcao_id: cargoHistFormData.descritivo_funcao_id,
    }
    if (cargoHistFormData.id) {
      const { error } = await supabase
        .from('historico_cargos')
        .update(payload)
        .eq('id', cargoHistFormData.id)
      if (error)
        toast({ title: 'Erro', description: 'Falha ao atualizar.', variant: 'destructive' })
      else toast({ title: 'Sucesso', description: 'Histórico de cargo atualizado.' })
    } else {
      const { error } = await supabase.from('historico_cargos').insert([payload])
      if (error)
        toast({ title: 'Erro', description: 'Falha ao adicionar.', variant: 'destructive' })
      else toast({ title: 'Sucesso', description: 'Novo histórico de cargo registrado.' })
    }
    setIsCargoHistDialogOpen(false)
    loadAllHistories(formData.id!)
    setSaving(false)
  }

  const confirmDeleteCargoHist = async () => {
    if (!cargoHistToDelete) return
    setSaving(true)
    const { error } = await supabase.from('historico_cargos').delete().eq('id', cargoHistToDelete)
    if (error) toast({ title: 'Erro', description: 'Falha ao excluir.', variant: 'destructive' })
    else toast({ title: 'Removido', description: 'Histórico removido com sucesso.' })
    loadAllHistories(formData.id!)
    setSaving(false)
    setCargoHistToDelete(null)
  }

  // Setor Methods
  const handleSaveSetorHist = async () => {
    if (!setorHistFormData.data_ingresso || !setorHistFormData.setor_id) {
      toast({
        title: 'Atenção',
        description: 'Data de Ingresso e Setor são obrigatórios.',
        variant: 'destructive',
      })
      return
    }
    setSaving(true)
    const payload = {
      colaborador_id: formData.id!,
      data_ingresso: setorHistFormData.data_ingresso,
      setor_id: setorHistFormData.setor_id,
    }
    if (setorHistFormData.id) {
      const { error } = await supabase
        .from('historico_setores')
        .update(payload)
        .eq('id', setorHistFormData.id)
      if (error)
        toast({ title: 'Erro', description: 'Falha ao atualizar.', variant: 'destructive' })
      else toast({ title: 'Sucesso', description: 'Histórico de setor atualizado.' })
    } else {
      const { error } = await supabase.from('historico_setores').insert([payload])
      if (error)
        toast({ title: 'Erro', description: 'Falha ao adicionar.', variant: 'destructive' })
      else toast({ title: 'Sucesso', description: 'Novo histórico de setor registrado.' })
    }
    setIsSetorHistDialogOpen(false)
    loadAllHistories(formData.id!)
    setSaving(false)
  }

  const confirmDeleteSetorHist = async () => {
    if (!setorHistToDelete) return
    setSaving(true)
    const { error } = await supabase.from('historico_setores').delete().eq('id', setorHistToDelete)
    if (error) toast({ title: 'Erro', description: 'Falha ao excluir.', variant: 'destructive' })
    else toast({ title: 'Removido', description: 'Histórico removido com sucesso.' })
    loadAllHistories(formData.id!)
    setSaving(false)
    setSetorHistToDelete(null)
  }

  const hasActiveContract = contracts.some((c) => !c.data_desligamento)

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
        <DialogContent className="sm:max-w-[750px] w-[95vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden border-[#ea5543]/20 shadow-lg">
          <DialogHeader className="p-6 pb-4 border-b border-[#f9c3ad]/30 bg-background shrink-0">
            <DialogTitle className="text-xl flex items-center gap-2 text-foreground">
              <div className="w-1.5 h-6 bg-[#ea5543] rounded-sm" />
              {formData.id ? 'Ficha do Colaborador' : 'Novo Colaborador'}
            </DialogTitle>
          </DialogHeader>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="px-6 pt-4 shrink-0 bg-background">
              <TabsList className="flex w-full flex-wrap sm:grid sm:grid-cols-5 bg-muted/40 p-1 h-auto sm:h-10">
                <TabsTrigger
                  value="details"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Dados Pessoais
                </TabsTrigger>
                <TabsTrigger
                  value="criteria"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Critérios
                </TabsTrigger>
                <TabsTrigger
                  value="contracts"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Contratos
                </TabsTrigger>
                <TabsTrigger
                  value="cargos"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Hist. Cargos
                </TabsTrigger>
                <TabsTrigger
                  value="setores"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Hist. Setores
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-background custom-scrollbar">
              <TabsContent
                value="details"
                className="m-0 space-y-6 animate-fade-in focus-visible:outline-none"
              >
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
                      onChange={(e) =>
                        setFormData({ ...formData, cpf: applyCPFMask(e.target.value) })
                      }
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
              </TabsContent>

              <TabsContent
                value="criteria"
                className="m-0 space-y-6 animate-fade-in focus-visible:outline-none h-full"
              >
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <Label className="text-lg font-semibold text-foreground">
                      Critérios de Avaliação
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Defina métricas de performance individuais para este colaborador.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => {
                      setCritFormData({ titulo: '', dimensao_id: '' })
                      setIsCritDialogOpen(true)
                    }}
                    className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
                  >
                    <Plus className="w-4 h-4 mr-1.5" /> Adicionar Critério
                  </Button>
                </div>

                <div className="border border-border rounded-md overflow-hidden bg-background">
                  <Table>
                    <TableHeader className="bg-muted/30">
                      <TableRow>
                        <TableHead className="font-medium">Título</TableHead>
                        <TableHead className="font-medium w-[150px]">Dimensão</TableHead>
                        <TableHead className="font-medium text-right w-[100px]">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formData.criterios_avaliacao.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                            Nenhum critério cadastrado para este colaborador.
                          </TableCell>
                        </TableRow>
                      )}
                      {formData.criterios_avaliacao.map((crit) => (
                        <TableRow
                          key={crit.id}
                          className="hover:bg-muted/50 group transition-colors"
                        >
                          <TableCell className="font-medium">{crit.titulo}</TableCell>
                          <TableCell>
                            <Badge className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none font-medium shadow-none">
                              {crit.dimensoes_avaliacao?.nome || '...'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                                onClick={() => {
                                  setCritFormData({
                                    id: crit.id,
                                    titulo: crit.titulo,
                                    dimensao_id: crit.dimensao_id,
                                  })
                                  setIsCritDialogOpen(true)
                                }}
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                onClick={() => setCritToDelete(crit.id!)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              <TabsContent
                value="contracts"
                className="m-0 animate-fade-in focus-visible:outline-none h-full"
              >
                {!formData.id ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
                    <Briefcase className="w-12 h-12 mb-4 text-muted" />
                    <p>Salve os dados pessoais do colaborador primeiro</p>
                    <p className="text-sm">para gerenciar seu histórico de contratos.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-lg font-semibold text-foreground">Contratos</Label>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Gerencie o histórico de vínculos do colaborador.
                        </p>
                      </div>
                      {!hasActiveContract && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setContractFormData({ data_contratacao: '', data_desligamento: '' })
                            setIsContractDialogOpen(true)
                          }}
                          className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
                        >
                          <Plus className="w-4 h-4 mr-1.5" /> Adicionar Contrato
                        </Button>
                      )}
                    </div>

                    <div className="border border-border rounded-md overflow-hidden bg-background">
                      <Table>
                        <TableHeader className="bg-muted/30">
                          <TableRow>
                            <TableHead className="font-medium">Data Contratação</TableHead>
                            <TableHead className="font-medium">Data Desligamento</TableHead>
                            <TableHead className="font-medium w-[120px]">Status</TableHead>
                            <TableHead className="font-medium text-right w-[100px]">
                              Ações
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loadingContracts ? (
                            <TableRow>
                              <TableCell colSpan={4} className="h-24 text-center">
                                <Loader2 className="w-5 h-5 mx-auto animate-spin text-[#ea5543]" />
                              </TableCell>
                            </TableRow>
                          ) : contracts.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={4}
                                className="text-center py-8 text-muted-foreground"
                              >
                                Nenhum contrato registrado para este colaborador.
                              </TableCell>
                            </TableRow>
                          ) : (
                            contracts.map((contract) => {
                              const isAtivo = !contract.data_desligamento
                              return (
                                <TableRow
                                  key={contract.id}
                                  className="hover:bg-muted/50 group transition-colors"
                                >
                                  <TableCell className="font-medium">
                                    {formatDate(contract.data_contratacao)}
                                  </TableCell>
                                  <TableCell className="text-muted-foreground">
                                    {formatDate(contract.data_desligamento)}
                                  </TableCell>
                                  <TableCell>
                                    {isAtivo ? (
                                      <Badge className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none shadow-none font-medium">
                                        Ativo
                                      </Badge>
                                    ) : (
                                      <Badge
                                        variant="secondary"
                                        className="text-muted-foreground border-none shadow-none font-medium"
                                      >
                                        Inativo
                                      </Badge>
                                    )}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                                        onClick={() => {
                                          setContractFormData(contract)
                                          setIsContractDialogOpen(true)
                                        }}
                                      >
                                        <Edit2 className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                        onClick={() => setContractToDelete(contract.id!)}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )
                            })
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent
                value="cargos"
                className="m-0 animate-fade-in focus-visible:outline-none h-full"
              >
                {!formData.id ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
                    <Briefcase className="w-12 h-12 mb-4 text-muted" />
                    <p>Salve os dados pessoais do colaborador primeiro</p>
                    <p className="text-sm">para gerenciar seu histórico de cargos.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-lg font-semibold text-foreground">
                          Histórico de Cargos
                        </Label>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Gerencie as movimentações de cargo do colaborador.
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setCargoHistFormData({ data_ingresso: '', descritivo_funcao_id: '' })
                          setIsCargoHistDialogOpen(true)
                        }}
                        className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
                      >
                        <Plus className="w-4 h-4 mr-1.5" /> Adicionar Histórico
                      </Button>
                    </div>

                    <div className="border border-border rounded-md overflow-hidden bg-background">
                      <Table>
                        <TableHeader className="bg-muted/30">
                          <TableRow>
                            <TableHead className="font-medium">Data de Ingresso</TableHead>
                            <TableHead className="font-medium">Cargo</TableHead>
                            <TableHead className="font-medium text-right w-[100px]">
                              Ações
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loadingCargoHist ? (
                            <TableRow>
                              <TableCell colSpan={3} className="h-24 text-center">
                                <Loader2 className="w-5 h-5 mx-auto animate-spin text-[#ea5543]" />
                              </TableCell>
                            </TableRow>
                          ) : cargoHistories.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={3}
                                className="text-center py-8 text-muted-foreground"
                              >
                                Nenhum histórico de cargo registrado.
                              </TableCell>
                            </TableRow>
                          ) : (
                            cargoHistories.map((hist) => (
                              <TableRow
                                key={hist.id}
                                className="hover:bg-muted/50 group transition-colors"
                              >
                                <TableCell className="font-medium">
                                  {formatDate(hist.data_ingresso)}
                                </TableCell>
                                <TableCell>{hist.descritivos_funcao?.nome || '-'}</TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                                      onClick={() => {
                                        setCargoHistFormData(hist)
                                        setIsCargoHistDialogOpen(true)
                                      }}
                                    >
                                      <Edit2 className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                      onClick={() => setCargoHistToDelete(hist.id!)}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent
                value="setores"
                className="m-0 animate-fade-in focus-visible:outline-none h-full"
              >
                {!formData.id ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
                    <Briefcase className="w-12 h-12 mb-4 text-muted" />
                    <p>Salve os dados pessoais do colaborador primeiro</p>
                    <p className="text-sm">para gerenciar seu histórico de setores.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-lg font-semibold text-foreground">
                          Histórico de Setores
                        </Label>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Gerencie as alocações de setor do colaborador.
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setSetorHistFormData({ data_ingresso: '', setor_id: '' })
                          setIsSetorHistDialogOpen(true)
                        }}
                        className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
                      >
                        <Plus className="w-4 h-4 mr-1.5" /> Adicionar Histórico
                      </Button>
                    </div>

                    <div className="border border-border rounded-md overflow-hidden bg-background">
                      <Table>
                        <TableHeader className="bg-muted/30">
                          <TableRow>
                            <TableHead className="font-medium">Data de Ingresso</TableHead>
                            <TableHead className="font-medium">Setor</TableHead>
                            <TableHead className="font-medium text-right w-[100px]">
                              Ações
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loadingSetorHist ? (
                            <TableRow>
                              <TableCell colSpan={3} className="h-24 text-center">
                                <Loader2 className="w-5 h-5 mx-auto animate-spin text-[#ea5543]" />
                              </TableCell>
                            </TableRow>
                          ) : setorHistories.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={3}
                                className="text-center py-8 text-muted-foreground"
                              >
                                Nenhum histórico de setor registrado.
                              </TableCell>
                            </TableRow>
                          ) : (
                            setorHistories.map((hist) => (
                              <TableRow
                                key={hist.id}
                                className="hover:bg-muted/50 group transition-colors"
                              >
                                <TableCell className="font-medium">
                                  {formatDate(hist.data_ingresso)}
                                </TableCell>
                                <TableCell>{hist.setores?.nome || '-'}</TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                                      onClick={() => {
                                        setSetorHistFormData(hist)
                                        setIsSetorHistDialogOpen(true)
                                      }}
                                    >
                                      <Edit2 className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                      onClick={() => setSetorHistToDelete(hist.id!)}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </TabsContent>
            </div>

            {(activeTab === 'details' || activeTab === 'criteria') && (
              <DialogFooter className="p-6 pt-4 border-t border-[#f9c3ad]/30 bg-muted/10 shrink-0">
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
            )}

            {activeTab !== 'details' && activeTab !== 'criteria' && (
              <DialogFooter className="p-6 pt-4 border-t border-[#f9c3ad]/30 bg-muted/10 shrink-0">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="text-[#6b7280] hover:bg-[#f9c3ad]/20 hover:text-[#ea5543] border-transparent"
                >
                  Fechar
                </Button>
              </DialogFooter>
            )}
          </Tabs>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Colaborador</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{colaboradorToDelete?.nome}</strong> do
              sistema? Esta ação removerá os dados e todo o seu histórico definitivamente e não pode
              ser desfeita.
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
                placeholder="Ex: Metas de Venda Q3"
                value={critFormData.titulo}
                onChange={(e) => setCritFormData({ ...critFormData, titulo: e.target.value })}
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>Dimensão Associada</Label>
              <Select
                value={critFormData.dimensao_id}
                onValueChange={(val) => setCritFormData({ ...critFormData, dimensao_id: val })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione uma dimensão" />
                </SelectTrigger>
                <SelectContent>
                  {dimensions.map((dim) => (
                    <SelectItem key={dim.id} value={dim.id}>
                      {dim.nome}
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

      {/* Criteria Delete Alert */}
      <AlertDialog open={!!critToDelete} onOpenChange={(open) => !open && setCritToDelete(null)}>
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Critério?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação removerá o critério da lista. Você precisará salvar o colaborador para
              confirmar a alteração.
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

      {/* Contract Add/Edit Dialog */}
      <Dialog
        open={isContractDialogOpen}
        onOpenChange={(open) => !saving && setIsContractDialogOpen(open)}
      >
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              {contractFormData.id ? 'Editar Contrato' : 'Novo Contrato'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>
                Data de Contratação <span className="text-[#ea5543]">*</span>
              </Label>
              <Input
                type="date"
                value={contractFormData.data_contratacao || ''}
                onChange={(e) =>
                  setContractFormData({ ...contractFormData, data_contratacao: e.target.value })
                }
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>Data de Desligamento</Label>
              <Input
                type="date"
                value={contractFormData.data_desligamento || ''}
                onChange={(e) =>
                  setContractFormData({ ...contractFormData, data_desligamento: e.target.value })
                }
                className="focus-visible:ring-[#ea5543]"
              />
              <p className="text-xs text-muted-foreground">
                Deixe em branco se o contrato estiver ativo.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsContractDialogOpen(false)}
              className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent text-[#6b7280]"
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSaveContract}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
              disabled={saving}
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {contractFormData.id ? 'Salvar Alterações' : 'Adicionar Contrato'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contract Delete Alert */}
      <AlertDialog
        open={!!contractToDelete}
        onOpenChange={(open) => !open && !saving && setContractToDelete(null)}
      >
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Contrato</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este contrato do histórico do colaborador? Esta ação
              não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteContract}
              disabled={saving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Cargo Add/Edit Dialog */}
      <Dialog
        open={isCargoHistDialogOpen}
        onOpenChange={(open) => !saving && setIsCargoHistDialogOpen(open)}
      >
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              {cargoHistFormData.id ? 'Editar Histórico de Cargo' : 'Novo Histórico de Cargo'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>
                Data de Ingresso <span className="text-[#ea5543]">*</span>
              </Label>
              <Input
                type="date"
                value={cargoHistFormData.data_ingresso || ''}
                onChange={(e) =>
                  setCargoHistFormData({ ...cargoHistFormData, data_ingresso: e.target.value })
                }
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>
                Cargo <span className="text-[#ea5543]">*</span>
              </Label>
              <Select
                value={cargoHistFormData.descritivo_funcao_id || ''}
                onValueChange={(v) =>
                  setCargoHistFormData({ ...cargoHistFormData, descritivo_funcao_id: v })
                }
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione um cargo" />
                </SelectTrigger>
                <SelectContent>
                  {cargos.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCargoHistDialogOpen(false)}
              disabled={saving}
              className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent text-[#6b7280]"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSaveCargoHist}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
              disabled={saving}
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {cargoHistFormData.id ? 'Salvar Alterações' : 'Adicionar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cargo Delete Alert */}
      <AlertDialog
        open={!!cargoHistToDelete}
        onOpenChange={(open) => !open && !saving && setCargoHistToDelete(null)}
      >
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Histórico</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este registro de cargo do histórico?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteCargoHist}
              disabled={saving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Setor Add/Edit Dialog */}
      <Dialog
        open={isSetorHistDialogOpen}
        onOpenChange={(open) => !saving && setIsSetorHistDialogOpen(open)}
      >
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              {setorHistFormData.id ? 'Editar Histórico de Setor' : 'Novo Histórico de Setor'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>
                Data de Ingresso <span className="text-[#ea5543]">*</span>
              </Label>
              <Input
                type="date"
                value={setorHistFormData.data_ingresso || ''}
                onChange={(e) =>
                  setSetorHistFormData({ ...setorHistFormData, data_ingresso: e.target.value })
                }
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>
                Setor <span className="text-[#ea5543]">*</span>
              </Label>
              <Select
                value={setorHistFormData.setor_id || ''}
                onValueChange={(v) => setSetorHistFormData({ ...setorHistFormData, setor_id: v })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione um setor" />
                </SelectTrigger>
                <SelectContent>
                  {setores.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsSetorHistDialogOpen(false)}
              disabled={saving}
              className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent text-[#6b7280]"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSaveSetorHist}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
              disabled={saving}
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {setorHistFormData.id ? 'Salvar Alterações' : 'Adicionar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Setor Delete Alert */}
      <AlertDialog
        open={!!setorHistToDelete}
        onOpenChange={(open) => !open && !saving && setSetorHistToDelete(null)}
      >
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Histórico</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este registro de setor do histórico?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteSetorHist}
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
