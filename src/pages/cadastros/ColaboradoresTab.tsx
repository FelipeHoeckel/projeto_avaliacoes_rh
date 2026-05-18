import { useState, useEffect, useMemo } from 'react'
import {
  Plus,
  Search,
  MoreVertical,
  Edit2,
  Trash2,
  Loader2,
  ShieldCheck,
  User,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  AlertCircle,
  ArrowRight,
  Mail,
  Camera,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  DropdownMenuCheckboxItem,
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
import { cn } from '@/lib/utils'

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

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '-'
  const [y, m, d] = dateStr.split('-')
  return `${d}/${m}/${y}`
}

const isPastOrToday = (dateStr: string | null) => {
  if (!dateStr) return false
  const todayStr = new Date().toISOString().split('T')[0]
  return dateStr <= todayStr
}

const defaultWizardData = {
  id: '',
  nome: '',
  cpf: '',
  email: '',
  telefone: '',
  eh_gestor: false,
  data_contratacao: '',
  data_desligamento: '',
  status_contrato: 'Ativo',
  initial_status: 'Ativo',
  setor_id: '',
  novo_setor_id: '',
  cargo_id: '',
  novo_cargo_id: '',
  necessita_experiencia: false,
  ciclos_experiencia_ids: [] as string[],
  contract_id: '',
  avatar_url: '',
  grupo_id: '',
}

function ErrorMsg({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div className="flex items-center gap-1.5 text-destructive mt-1 text-sm animate-in fade-in slide-in-from-top-1">
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span>{message}</span>
    </div>
  )
}

const SelectSkeleton = () => <Skeleton className="h-10 w-full rounded-md" />

import { useAuth } from '@/hooks/use-auth'

export default function ColaboradoresTab() {
  const { toast } = useToast()
  const { profile, permissionDetails } = useAuth()
  const canEdit = profile?.role === 'Admin' || permissionDetails['colaboradores']?.editar === true

  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [cargos, setCargos] = useState<any[]>([])
  const [setores, setSetores] = useState<any[]>([])
  const [ciclosExperiencia, setCiclosExperiencia] = useState<any[]>([])
  const [gruposPermissao, setGruposPermissao] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorState, setErrorState] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterCargo, setFilterCargo] = useState('Todos')
  const [filterSetor, setFilterSetor] = useState('Todos')
  const [filterStatus, setFilterStatus] = useState('Ativo')
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(
    null,
  )

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [wizardStep, setWizardStep] = useState(1)
  const [wizardData, setWizardData] = useState(defaultWizardData)
  const [wizardErrors, setWizardErrors] = useState<Record<string, string>>({})
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  const [isNovaContratacao, setIsNovaContratacao] = useState(false)
  const [isInactivateConfirmOpen, setIsInactivateConfirmOpen] = useState(false)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [colaboradorToDelete, setColaboradorToDelete] = useState<any>(null)

  const [isMudarSetorOpen, setIsMudarSetorOpen] = useState(false)
  const [mudarSetorData, setMudarSetorData] = useState({
    setor_id: '',
    necessita_experiencia: false,
    ciclos_experiencia_ids: [] as string[],
    atualiza_data_ciclo_recorrente: false,
  })

  const [isMudarCargoOpen, setIsMudarCargoOpen] = useState(false)
  const [mudarCargoData, setMudarCargoData] = useState({
    cargo_id: '',
    necessita_experiencia: false,
    ciclos_experiencia_ids: [] as string[],
    atualiza_data_ciclo_recorrente: false,
  })

  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false)
  const [colaboradorToInvite, setColaboradorToInvite] = useState<any>(null)

  const isInactiveReadOnly = Boolean(
    wizardData.id && wizardData.initial_status === 'Inativo' && !isNovaContratacao,
  )

  const fetchData = async () => {
    setLoading(true)
    setErrorState(null)
    const [resColab, resCargos, resSetores, resCiclos, resGrupos, resUsuarios] = await Promise.all([
      supabase
        .from('colaboradores')
        .select(`
          *,
          historico_contratos(id, data_contratacao, data_desligamento, status),
          historico_cargos(id, data_ingresso, descritivo_funcao_id, status, necessita_experiencia, ciclos_experiencia_ids, descritivos_funcao(id, nome, eh_cargo_gestao)),
          historico_setores(id, data_ingresso, setor_id, status, necessita_experiencia, ciclos_experiencia_ids, setores(id, nome)),
          avaliacoes!avaliacoes_colaborador_id_fkey(data_vencimento, status, ciclo)
        `)
        .order('nome'),
      supabase
        .from('descritivos_funcao')
        .select('id, nome, eh_cargo_gestao')
        .eq('ativo', true)
        .order('nome'),
      supabase.from('setores').select('id, nome').eq('ativo', true).order('nome'),
      supabase
        .from('ciclos_avaliacao')
        .select('id, nome, tipo')
        .eq('tipo', 'Experiência')
        .eq('status', 'Ativo')
        .order('nome'),
      supabase.from('grupos_permissao').select('id, nome').order('nome'),
      supabase.from('usuarios').select('email, grupo_id'),
    ])

    if (resColab.error) {
      setErrorState('Falha ao carregar colaboradores. Verifique sua conexão e tente novamente.')
      toast({
        title: 'Erro',
        description: 'Falha ao carregar colaboradores.',
        variant: 'destructive',
      })
    } else {
      const mapped = (resColab.data || []).map((c: any) => {
        const sortedCargos = (c.historico_cargos || [])
          .slice()
          .sort(
            (a: any, b: any) =>
              new Date(b.data_ingresso).getTime() - new Date(a.data_ingresso).getTime(),
          )
        const activeCargo =
          sortedCargos.find((cargo: any) => cargo.status === 'Ativo') || sortedCargos[0] || null

        const sortedSetores = (c.historico_setores || [])
          .slice()
          .sort(
            (a: any, b: any) =>
              new Date(b.data_ingresso).getTime() - new Date(a.data_ingresso).getTime(),
          )
        const activeSetor =
          sortedSetores.find((setor: any) => setor.status === 'Ativo') || sortedSetores[0] || null

        const avaliacoesPendente = (c.avaliacoes || [])
          .filter((r: any) => r.status === 'Pendente' && r.data_vencimento)
          .sort((a: any, b: any) => a.data_vencimento.localeCompare(b.data_vencimento))

        const nextEval = avaliacoesPendente[0] || null
        const usuario = (resUsuarios.data || []).find((u: any) => u.email === c.email)

        return {
          ...c,
          latestCargo: activeCargo,
          latestSetor: activeSetor,
          nextEvaluationDate: nextEval?.data_vencimento || null,
          nextEvaluationCycle: nextEval?.ciclo || null,
          grupo_id: c.grupo_id || usuario?.grupo_id || '',
        }
      })
      setColaboradores(mapped)
    }
    if (resCargos.data) setCargos(resCargos.data)
    if (resSetores.data) setSetores(resSetores.data)
    if (resCiclos.data) setCiclosExperiencia(resCiclos.data)
    if (resGrupos.data) setGruposPermissao(resGrupos.data)

    setLoading(false)
  }

  const checkSectorHasActiveGestor = async (sectorId: string, excludeColabId?: string) => {
    const { data: possibleManagers } = await supabase
      .from('colaboradores')
      .select(
        `id, historico_contratos ( data_desligamento, data_contratacao, status ), historico_setores ( setor_id, data_ingresso, status )`,
      )
      .eq('eh_gestor', true)

    if (!possibleManagers) return false

    return possibleManagers.some((manager: any) => {
      if (excludeColabId && manager.id === excludeColabId) return false
      const activeContract =
        (manager.historico_contratos || []).find((c: any) => c.status === 'Ativo') ||
        (manager.historico_contratos || []).sort(
          (a: any, b: any) =>
            new Date(b.data_contratacao).getTime() - new Date(a.data_contratacao).getTime(),
        )[0]
      const isActive =
        activeContract && (activeContract.status === 'Ativo' || !activeContract.data_desligamento)
      const activeSector =
        (manager.historico_setores || []).find((s: any) => s.status === 'Ativo') ||
        (manager.historico_setores || []).sort(
          (a: any, b: any) =>
            new Date(b.data_ingresso).getTime() - new Date(a.data_ingresso).getTime(),
        )[0]
      const isCurrentSector = activeSector && activeSector.setor_id === sectorId
      return isActive && isCurrentSector
    })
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

      const derivedCargoId = c.latestCargo?.descritivo_funcao_id
      const derivedSetorId = c.latestSetor?.setor_id

      const matchCargo = filterCargo === 'Todos' || derivedCargoId === filterCargo
      const matchSetor = filterSetor === 'Todos' || derivedSetorId === filterSetor
      const matchStatus = filterStatus === 'Todos' || c.status === filterStatus

      return matchSearch && matchCargo && matchSetor && matchStatus
    })
  }, [colaboradores, searchTerm, filterCargo, filterSetor, filterStatus])

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc'
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc'
    setSortConfig({ key, direction })
  }

  const sortedAndFiltered = useMemo(() => {
    let result = [...filtered]
    if (sortConfig) {
      result.sort((a, b) => {
        if (sortConfig.key === 'nextEvaluationDate') {
          if (!a.nextEvaluationDate && !b.nextEvaluationDate) return 0
          if (!a.nextEvaluationDate) return 1
          if (!b.nextEvaluationDate) return -1
          if (a.nextEvaluationDate < b.nextEvaluationDate)
            return sortConfig.direction === 'asc' ? -1 : 1
          if (a.nextEvaluationDate > b.nextEvaluationDate)
            return sortConfig.direction === 'asc' ? 1 : -1
          return 0
        }
        return 0
      })
    }
    return result
  }, [filtered, sortConfig])

  const openDialog = (emp?: any) => {
    if (emp) {
      const activeContract =
        (emp.historico_contratos || []).find((c: any) => c.status === 'Ativo') ||
        (emp.historico_contratos || []).sort(
          (a: any, b: any) =>
            new Date(b.data_contratacao).getTime() - new Date(a.data_contratacao).getTime(),
        )[0]
      setWizardData({
        id: emp.id,
        nome: emp.nome,
        cpf: emp.cpf || '',
        email: emp.email || '',
        telefone: emp.telefone || '',
        eh_gestor: emp.eh_gestor || false,
        data_contratacao: activeContract?.data_contratacao || '',
        data_desligamento: activeContract?.data_desligamento || '',
        status_contrato: emp.status || 'Ativo',
        initial_status: emp.status || 'Ativo',
        setor_id: emp.latestSetor?.setor_id || '',
        novo_setor_id: '',
        cargo_id: emp.latestCargo?.descritivo_funcao_id || '',
        novo_cargo_id: '',
        necessita_experiencia:
          emp.latestCargo?.necessita_experiencia || emp.latestSetor?.necessita_experiencia || false,
        ciclos_experiencia_ids:
          emp.latestCargo?.ciclos_experiencia_ids || emp.latestSetor?.ciclos_experiencia_ids || [],
        contract_id: activeContract?.id || '',
        avatar_url: emp.avatar_url || '',
        grupo_id: emp.grupo_id || '',
      })
      if (emp.status === 'Inativo') {
        setWizardStep(0)
      } else {
        setWizardStep(1)
      }
    } else {
      setWizardData(defaultWizardData)
      setWizardStep(1)
    }
    setWizardErrors({})
    setIsNovaContratacao(false)
    setIsDialogOpen(true)
  }

  const handleRemoveAvatar = async () => {
    try {
      setUploadingAvatar(true)
      if (wizardData.avatar_url) {
        const urlParts = wizardData.avatar_url.split('/avatars/')
        if (urlParts.length === 2) {
          const filePath = urlParts[1].split('?')[0]
          await supabase.storage.from('avatars').remove([filePath])
        }
      }

      if (wizardData.id) {
        await supabase.from('colaboradores').update({ avatar_url: null }).eq('id', wizardData.id)
        fetchData()
      }

      setWizardData((prev) => ({ ...prev, avatar_url: '' }))
      toast({ title: 'Sucesso', description: 'Foto removida com sucesso.' })
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Falha ao remover a foto.',
        variant: 'destructive',
      })
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleNextWizardStep = async () => {
    const errors: Record<string, string> = {}
    if (wizardStep === 1) {
      if (!wizardData.nome.trim()) errors.nome = 'O Nome é obrigatório.'
      if (!wizardData.cpf) errors.cpf = 'O CPF é obrigatório.'

      const rawCpf = wizardData.cpf.replace(/\D/g, '')
      if (rawCpf && !isValidCPF(rawCpf)) errors.cpf = 'CPF com formato inválido.'
      if (wizardData.email && !isValidEmail(wizardData.email))
        errors.email = 'E-mail com formato inválido.'

      if (Object.keys(errors).length > 0) {
        setWizardErrors(errors)
        return
      }

      if (!wizardData.id) {
        setSaving(true)
        const { data: existing } = await supabase
          .from('colaboradores')
          .select('id')
          .eq('cpf', rawCpf)
          .maybeSingle()
        setSaving(false)
        if (existing) {
          setWizardErrors({ cpf: 'Já existe um colaborador cadastrado com este CPF.' })
          return
        }
      }
    } else if (wizardStep === 2) {
      if (!wizardData.data_contratacao) errors.data_contratacao = 'Data de Início é obrigatória.'
      if (Object.keys(errors).length > 0) {
        setWizardErrors(errors)
        return
      }
      if (
        wizardData.id &&
        !isNovaContratacao &&
        wizardData.status_contrato === 'Inativo' &&
        wizardData.initial_status === 'Ativo'
      ) {
        setIsInactivateConfirmOpen(true)
        return
      }
    } else if (wizardStep === 3) {
      if (wizardData.id && !isNovaContratacao && wizardData.novo_setor_id) {
        toast({
          title: 'Atenção',
          description: 'Confirme a mudança de setor antes de prosseguir.',
          variant: 'destructive',
        })
        return
      }
      if ((!wizardData.id || isNovaContratacao) && !wizardData.setor_id)
        errors.setor_id = 'Selecione um setor.'
      if (Object.keys(errors).length > 0) {
        setWizardErrors(errors)
        return
      }

      if (wizardData.eh_gestor) {
        setSaving(true)
        const targetSetor = wizardData.novo_setor_id || wizardData.setor_id
        const hasGestor = await checkSectorHasActiveGestor(targetSetor, wizardData.id)
        setSaving(false)
        if (hasGestor) {
          if (wizardData.novo_setor_id) {
            setWizardErrors({ novo_setor_id: 'Este setor já possui um gestor responsável.' })
          } else {
            setWizardErrors({ setor_id: 'Este setor já possui um gestor responsável.' })
          }
          return
        }
      }
    } else if (wizardStep === 4) {
      if ((!wizardData.id || isNovaContratacao) && !wizardData.cargo_id)
        errors.cargo_id = 'Selecione um cargo.'
      if (Object.keys(errors).length > 0) {
        setWizardErrors(errors)
        return
      }
    }
    setWizardErrors({})
    setWizardStep((s) => s + 1)
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadingAvatar(true)
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`
      const filePath = `colaboradores/${fileName}`

      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file)
      if (uploadError) throw uploadError

      const {
        data: { publicUrl },
      } = supabase.storage.from('avatars').getPublicUrl(filePath)

      if (wizardData.id) {
        await supabase
          .from('colaboradores')
          .update({ avatar_url: publicUrl })
          .eq('id', wizardData.id)
        fetchData()
      }

      setWizardData((prev) => ({ ...prev, avatar_url: publicUrl }))
      toast({ title: 'Sucesso', description: 'Foto carregada com sucesso.' })
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.message || 'Falha ao fazer upload da foto.',
        variant: 'destructive',
      })
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleSaveWizard = async (isInactivatingParam: boolean | any = false) => {
    const isInactivating = isInactivatingParam === true
    const errors: Record<string, string> = {}

    if (wizardData.id && !isNovaContratacao && !isInactivating) {
      if (wizardData.novo_cargo_id) {
        toast({
          title: 'Atenção',
          description: 'Confirme a mudança de cargo antes de salvar.',
          variant: 'destructive',
        })
        return
      }
    } else if (!wizardData.id || isNovaContratacao) {
      if (!wizardData.cargo_id && !isInactivating) {
        errors.cargo_id = 'Selecione um cargo.'
      }
      if (
        wizardData.necessita_experiencia &&
        wizardData.ciclos_experiencia_ids.length === 0 &&
        !isInactivating
      ) {
        errors.ciclos_experiencia_ids = 'Selecione ao menos 1 ciclo.'
      }
    }

    if (Object.keys(errors).length > 0) {
      setWizardErrors(errors)
      return
    }

    setWizardErrors({})
    setSaving(true)

    if (wizardData.id) {
      if (!isNovaContratacao && !isInactivating) {
        const currentCargo = cargos.find((c) => c.id === wizardData.cargo_id)
        if (
          currentCargo &&
          currentCargo.eh_cargo_gestao !== wizardData.eh_gestor &&
          !wizardData.novo_cargo_id
        ) {
          setSaving(false)
          setWizardStep(4)
          setWizardErrors({
            novo_cargo_id: 'A opção "É Gestor" atualizada exige uma mudança de cargo compatível.',
          })
          return
        }
      }

      const payload = {
        colaborador_id: wizardData.id,
        nome: wizardData.nome.trim(),
        cpf: wizardData.cpf.replace(/\D/g, ''),
        email: wizardData.email.trim() || null,
        telefone: wizardData.telefone.replace(/\D/g, '') || null,
        eh_gestor: wizardData.eh_gestor,
        data_inicio: wizardData.data_contratacao,
        data_fim: wizardData.data_desligamento || undefined,
        status: isInactivating ? 'Inativo' : wizardData.status_contrato,
        novo_setor_id: wizardData.novo_setor_id || undefined,
        novo_cargo_id: wizardData.novo_cargo_id || undefined,
        setor_id: wizardData.setor_id,
        cargo_id: wizardData.cargo_id,
        necessidade_experiencia: isNovaContratacao ? wizardData.necessita_experiencia : false,
        ciclos_selecionados: isNovaContratacao ? wizardData.ciclos_experiencia_ids : [],
        atualizar_data_base_recorrente: false,
        nova_contratacao: isNovaContratacao,
        avatar_url: wizardData.avatar_url,
        grupo_id: wizardData.grupo_id || null,
      }

      const { data, error } = await supabase.functions.invoke('update-colaborador-completo', {
        body: payload,
      })

      let errorMsg = data?.error

      if (error) {
        errorMsg = error.message
        try {
          const context = (error as any).context
          if (context && typeof context.json === 'function') {
            const clonedResponse = context.clone()
            const errData = await clonedResponse.json()
            if (errData?.error) errorMsg = errData.error
          }
        } catch (e) {
          // ignore
        }
      }

      if (errorMsg) {
        if (errorMsg.includes('CPF')) {
          setWizardStep(1)
          setWizardErrors({ cpf: errorMsg })
          toast({
            title: 'Atenção',
            description: errorMsg,
            variant: 'destructive',
          })
        } else {
          toast({
            title: 'Erro',
            description: errorMsg || 'Falha ao atualizar colaborador.',
            variant: 'destructive',
          })
        }
        setSaving(false)
        return
      }

      toast({ title: 'Sucesso', description: 'Colaborador atualizado com sucesso.' })
      setIsDialogOpen(false)
      fetchData()
      setSaving(false)
    } else {
      const payload = {
        nome: wizardData.nome.trim(),
        cpf: wizardData.cpf.replace(/\D/g, ''),
        email: wizardData.email.trim() || null,
        telefone: wizardData.telefone.replace(/\D/g, '') || null,
        eh_gestor: wizardData.eh_gestor,
        data_inicio: wizardData.data_contratacao,
        data_fim: wizardData.data_desligamento || undefined,
        status: wizardData.status_contrato,
        setor_id: wizardData.setor_id,
        cargo_id: wizardData.cargo_id,
        necessidade_experiencia: wizardData.necessita_experiencia,
        ciclos_selecionados: wizardData.necessita_experiencia
          ? wizardData.ciclos_experiencia_ids
          : [],
        avatar_url: wizardData.avatar_url,
        grupo_id: wizardData.grupo_id || null,
      }

      const { data, error } = await supabase.functions.invoke('create-colaborador-completo', {
        body: payload,
      })

      let errorMsg = data?.error

      if (error) {
        errorMsg = error.message
        try {
          const context = (error as any).context
          if (context && typeof context.json === 'function') {
            const clonedResponse = context.clone()
            const errData = await clonedResponse.json()
            if (errData?.error) errorMsg = errData.error
          }
        } catch (e) {
          // ignore
        }
      }

      if (errorMsg) {
        if (errorMsg.includes('CPF')) {
          setWizardStep(1)
          setWizardErrors({ cpf: errorMsg })
          toast({
            title: 'Atenção',
            description: errorMsg,
            variant: 'destructive',
          })
        } else {
          toast({
            title: 'Erro',
            description: errorMsg || 'Falha ao salvar colaborador.',
            variant: 'destructive',
          })
        }
        setSaving(false)
        return
      }

      toast({ title: 'Sucesso', description: 'Colaborador cadastrado com sucesso.' })
      setIsDialogOpen(false)
      fetchData()
      setSaving(false)
    }
  }

  const requestInvite = (colab: any) => {
    if (!colab.email) {
      toast({
        title: 'Atenção',
        description: 'Colaborador não possui e-mail cadastrado.',
        variant: 'destructive',
      })
      return
    }
    setColaboradorToInvite(colab)
    setIsInviteDialogOpen(true)
  }

  const handleInvite = async () => {
    if (!colaboradorToInvite?.email) return

    setSaving(true)
    const res = await supabase.functions.invoke('manage-users', {
      body: {
        action: 'inviteUser',
        email: colaboradorToInvite.email,
        nome: colaboradorToInvite.nome,
        role: colaboradorToInvite.eh_gestor ? 'Gestor' : 'Colaborador',
        status: true,
        grupo_id: colaboradorToInvite.grupo_id || null,
      },
    })

    setSaving(false)

    let errorMsg = res.data?.error
    if (res.error) {
      errorMsg = res.error.message
      try {
        const context = (res.error as any).context
        if (context && typeof context.json === 'function') {
          const clonedResponse = context.clone()
          const errData = await clonedResponse.json()
          if (errData?.error) errorMsg = errData.error
        }
      } catch (e) {
        // ignore
      }
    }

    if (errorMsg) {
      if (
        errorMsg.toLowerCase().includes('already registered') ||
        errorMsg.toLowerCase().includes('já existe')
      ) {
        toast({
          title: 'Atenção',
          description: 'Este e-mail já possui um usuário cadastrado.',
          variant: 'destructive',
        })
      } else {
        toast({ title: 'Erro', description: errorMsg, variant: 'destructive' })
      }
    } else {
      toast({ title: 'Sucesso', description: `Convite enviado para ${colaboradorToInvite.email}.` })
      setIsInviteDialogOpen(false)
      setColaboradorToInvite(null)
    }
  }

  const requestDelete = (colab: any) => {
    setColaboradorToDelete(colab)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!colaboradorToDelete?.id) return
    setSaving(true)
    const { data, error } = await supabase.functions.invoke('delete-colaborador', {
      body: { id: colaboradorToDelete.id },
    })

    let errorMsg = data?.error
    if (error) {
      errorMsg = error.message
      try {
        const context = (error as any).context
        if (context && typeof context.json === 'function') {
          const clonedResponse = context.clone()
          const errData = await clonedResponse.json()
          if (errData?.error) errorMsg = errData.error
        }
      } catch (e) {
        // ignore
      }
    }

    if (errorMsg) {
      toast({
        title: 'Erro',
        description: errorMsg || 'Não foi possível excluir o colaborador.',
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

  const handleOpenMudarSetor = () => {
    setMudarSetorData({
      setor_id: wizardData.novo_setor_id,
      necessita_experiencia: wizardData.necessita_experiencia,
      ciclos_experiencia_ids: wizardData.ciclos_experiencia_ids,
      atualiza_data_ciclo_recorrente: false,
    })
    setIsMudarSetorOpen(true)
  }

  const handleMudarSetor = async () => {
    if (!mudarSetorData.setor_id) return
    if (
      mudarSetorData.necessita_experiencia &&
      mudarSetorData.ciclos_experiencia_ids.length === 0
    ) {
      toast({
        title: 'Atenção',
        description: 'Selecione ao menos 1 ciclo.',
        variant: 'destructive',
      })
      return
    }

    if (wizardData.eh_gestor) {
      const hasGestor = await checkSectorHasActiveGestor(mudarSetorData.setor_id, wizardData.id)
      if (hasGestor) {
        toast({
          title: 'Atenção',
          description: 'Este setor já possui um gestor responsável.',
          variant: 'destructive',
        })
        return
      }
    }

    setSaving(true)
    const res = await supabase.functions.invoke('update-setor-cargo-colaborador', {
      body: {
        colaborador_id: wizardData.id,
        novo_setor_id: mudarSetorData.setor_id,
        necessidade_experiencia: mudarSetorData.necessita_experiencia,
        ciclos_selecionados: mudarSetorData.necessita_experiencia
          ? mudarSetorData.ciclos_experiencia_ids
          : [],
        atualizar_data_base_recorrente: mudarSetorData.atualiza_data_ciclo_recorrente,
      },
    })

    let errorMsg = res.data?.error
    if (res.error) {
      errorMsg = res.error.message
      try {
        const context = (res.error as any).context
        if (context && typeof context.json === 'function') {
          const clonedResponse = context.clone()
          const errData = await clonedResponse.json()
          if (errData?.error) errorMsg = errData.error
        }
      } catch (e) {
        // ignore
      }
    }

    if (errorMsg) {
      toast({
        title: 'Erro',
        description: errorMsg || 'Falha ao mudar setor.',
        variant: 'destructive',
      })
      setSaving(false)
      return
    }

    toast({ title: 'Sucesso', description: 'Setor atualizado com sucesso.' })
    setWizardData((prev) => ({
      ...prev,
      setor_id: mudarSetorData.setor_id,
      novo_setor_id: '',
      necessita_experiencia: mudarSetorData.necessita_experiencia,
      ciclos_experiencia_ids: mudarSetorData.necessita_experiencia
        ? mudarSetorData.ciclos_experiencia_ids
        : [],
    }))
    setIsMudarSetorOpen(false)
    setSaving(false)
    fetchData()
  }

  const handleOpenMudarCargo = () => {
    setMudarCargoData({
      cargo_id: wizardData.novo_cargo_id,
      necessita_experiencia: wizardData.necessita_experiencia,
      ciclos_experiencia_ids: wizardData.ciclos_experiencia_ids,
      atualiza_data_ciclo_recorrente: false,
    })
    setIsMudarCargoOpen(true)
  }

  const handleMudarCargo = async () => {
    if (!mudarCargoData.cargo_id) return
    if (
      mudarCargoData.necessita_experiencia &&
      mudarCargoData.ciclos_experiencia_ids.length === 0
    ) {
      toast({
        title: 'Atenção',
        description: 'Selecione ao menos 1 ciclo.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    const res = await supabase.functions.invoke('update-setor-cargo-colaborador', {
      body: {
        colaborador_id: wizardData.id,
        novo_cargo_id: mudarCargoData.cargo_id,
        necessidade_experiencia: mudarCargoData.necessita_experiencia,
        ciclos_selecionados: mudarCargoData.necessita_experiencia
          ? mudarCargoData.ciclos_experiencia_ids
          : [],
        atualizar_data_base_recorrente: mudarCargoData.atualiza_data_ciclo_recorrente,
      },
    })

    let errorMsg = res.data?.error
    if (res.error) {
      errorMsg = res.error.message
      try {
        const context = (res.error as any).context
        if (context && typeof context.json === 'function') {
          const clonedResponse = context.clone()
          const errData = await clonedResponse.json()
          if (errData?.error) errorMsg = errData.error
        }
      } catch (e) {
        // ignore
      }
    }

    if (errorMsg) {
      toast({
        title: 'Erro',
        description: errorMsg || 'Falha ao mudar cargo.',
        variant: 'destructive',
      })
      setSaving(false)
      return
    }

    toast({ title: 'Sucesso', description: 'Cargo atualizado com sucesso.' })
    setWizardData((prev) => ({
      ...prev,
      cargo_id: mudarCargoData.cargo_id,
      novo_cargo_id: '',
      necessita_experiencia: mudarCargoData.necessita_experiencia,
      ciclos_experiencia_ids: mudarCargoData.necessita_experiencia
        ? mudarCargoData.ciclos_experiencia_ids
        : [],
    }))
    setIsMudarCargoOpen(false)
    setSaving(false)
    fetchData()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row justify-between gap-4">
        <div className="flex flex-col sm:flex-row flex-1 gap-4">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, e-mail ou CPF..."
              className="pl-9 focus-visible:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-[140px] focus:ring-primary">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Ativo">Ativos</SelectItem>
              <SelectItem value="Inativo">Inativos</SelectItem>
              <SelectItem value="Todos">Todos</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterSetor} onValueChange={setFilterSetor}>
            <SelectTrigger className="w-full sm:w-[180px] focus:ring-primary">
              <SelectValue placeholder="Setor Atual" />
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
            <SelectTrigger className="w-full sm:w-[220px] focus:ring-primary">
              <SelectValue placeholder="Cargo Atual" />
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
        {canEdit && (
          <Button
            onClick={() => openDialog()}
            className="bg-primary hover:bg-primary/90 text-primary-foreground w-full lg:w-auto transition-transform active:scale-[0.98]"
          >
            <Plus className="mr-2 h-4 w-4" /> Novo Colaborador
          </Button>
        )}
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-8 w-20 shrink-0" />
                <Skeleton className="h-8 w-20 shrink-0" />
                <Skeleton className="h-8 w-20 shrink-0" />
              </div>
            ))}
          </div>
        ) : errorState ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8">
            <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">Erro ao carregar</h3>
            <p className="text-muted-foreground mb-6 max-w-md">{errorState}</p>
            <Button onClick={fetchData} variant="outline">
              Tentar Novamente
            </Button>
          </div>
        ) : colaboradores.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 animate-fade-in">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              Nenhum colaborador cadastrado
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Você ainda não possui colaboradores no sistema. Comece adicionando o primeiro
              colaborador para gerenciar contratos, cargos e avaliações.
            </p>
            {canEdit && (
              <Button
                onClick={() => openDialog()}
                className="bg-primary hover:bg-primary/90 text-primary-foreground transition-transform active:scale-[0.98]"
              >
                <Plus className="mr-2 h-4 w-4" /> Adicionar Colaborador
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto min-h-[400px]">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Nome</TableHead>
                  <TableHead className="text-muted-foreground">CPF</TableHead>
                  <TableHead className="text-muted-foreground">E-mail</TableHead>
                  <TableHead className="text-muted-foreground">Telefone</TableHead>
                  <TableHead className="text-muted-foreground">Cargo Atual</TableHead>
                  <TableHead className="text-muted-foreground">Setor Atual</TableHead>
                  <TableHead className="text-muted-foreground">É Gestor?</TableHead>
                  <TableHead
                    className="text-muted-foreground cursor-pointer hover:text-foreground select-none"
                    onClick={() => handleSort('nextEvaluationDate')}
                  >
                    <div className="flex items-center gap-1">
                      Próxima Avaliação
                      {sortConfig?.key === 'nextEvaluationDate' ? (
                        sortConfig.direction === 'asc' ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )
                      ) : (
                        <ArrowUpDown className="w-4 h-4 opacity-50" />
                      )}
                    </div>
                  </TableHead>
                  <TableHead className="text-right text-muted-foreground">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedAndFiltered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      Nenhum colaborador encontrado com os filtros atuais.
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedAndFiltered.map((emp) => (
                    <TableRow key={emp.id} className="group hover:bg-muted/50 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 shrink-0 border border-muted">
                            <AvatarImage
                              src={emp.avatar_url || ''}
                              alt={emp.nome}
                              className="object-cover"
                            />
                            <AvatarFallback className="bg-muted text-muted-foreground">
                              {emp.nome ? (
                                emp.nome.charAt(0).toUpperCase()
                              ) : (
                                <User className="h-4 w-4" />
                              )}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-foreground">{emp.nome}</span>
                          {emp.status === 'Inativo' && (
                            <Badge
                              variant="secondary"
                              className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0"
                            >
                              Inativo
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {emp.cpf ? applyCPFMask(emp.cpf) : '-'}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{emp.email || '-'}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {emp.telefone ? applyPhoneMask(emp.telefone) : '-'}
                      </TableCell>
                      <TableCell>
                        {emp.latestCargo?.descritivos_funcao?.nome ? (
                          <Badge
                            variant="outline"
                            className="font-normal text-primary border-primary/20 bg-primary/10"
                          >
                            {emp.latestCargo.descritivos_funcao.nome}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-medium text-foreground">
                          {emp.latestSetor?.setores?.nome || '-'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {emp.eh_gestor ? (
                          <div className="flex items-center text-primary gap-1.5 text-sm font-medium">
                            <ShieldCheck className="w-4 h-4" /> Sim
                          </div>
                        ) : (
                          <div className="flex items-center text-muted-foreground gap-1.5 text-sm">
                            <User className="w-4 h-4" /> Não
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {emp.nextEvaluationDate ? (
                          <div className="flex flex-col">
                            <span
                              className={cn(
                                'font-medium whitespace-nowrap',
                                isPastOrToday(emp.nextEvaluationDate)
                                  ? 'text-destructive'
                                  : 'text-foreground',
                              )}
                            >
                              {formatDate(emp.nextEvaluationDate)}
                            </span>
                            {emp.nextEvaluationCycle && (
                              <span className="text-xs text-muted-foreground whitespace-nowrap">
                                {emp.nextEvaluationCycle}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm italic whitespace-nowrap">
                            Sem avaliação
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {canEdit && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/10 hover:text-primary"
                              >
                                <MoreVertical className="h-4 w-4 text-muted-foreground" />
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
                                className="cursor-pointer"
                                onClick={() => requestInvite(emp)}
                              >
                                <Mail className="mr-2 h-4 w-4 text-muted-foreground" /> Enviar
                                Convite
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                                onClick={() => requestDelete(emp)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" /> Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={(open) => !saving && setIsDialogOpen(open)}>
        <DialogContent className="sm:max-w-[750px] w-[95vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden border-border shadow-lg">
          <DialogHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <DialogTitle className="text-xl flex items-center gap-2 text-foreground">
              <div className="w-1.5 h-6 bg-primary rounded-sm" />
              {wizardStep === 0
                ? 'Colaborador Inativo'
                : wizardData.id
                  ? isNovaContratacao
                    ? 'Nova Contratação'
                    : 'Editar Colaborador'
                  : 'Novo Colaborador'}
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 bg-background custom-scrollbar">
              <div className="max-w-2xl mx-auto border border-border rounded-xl shadow-sm bg-card p-6 relative">
                {wizardStep > 0 && (
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex space-x-2 w-full">
                      {Array.from(
                        { length: wizardData.id && !isNovaContratacao ? 4 : 5 },
                        (_, i) => i + 1,
                      ).map((step) => (
                        <div key={step} className="flex-1">
                          <div
                            className={cn(
                              'h-2 rounded-full transition-colors duration-300',
                              wizardStep >= step ? 'bg-primary' : 'bg-muted',
                            )}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {wizardStep === 0 &&
                  wizardData.id &&
                  wizardData.initial_status === 'Inativo' &&
                  !isNovaContratacao && (
                    <div className="flex flex-col items-center justify-center text-center py-12 px-4 space-y-4 animate-in fade-in">
                      <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                        <User className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-medium text-foreground">Contrato Encerrado</h3>
                      <p className="text-muted-foreground max-w-md">
                        O contrato de <strong>{wizardData.nome}</strong> encontra-se inativo.
                        Cadastros inativos são bloqueados para edição por segurança.
                      </p>
                      <p className="text-sm text-muted-foreground max-w-md mb-4">
                        Para editar seus dados pessoais, alterar cargos ou atribuir novos setores,
                        inicie um processo de recontratação.
                      </p>
                      <Button
                        size="lg"
                        className="bg-primary text-primary-foreground hover:bg-primary/90 mt-6"
                        onClick={() => {
                          setIsNovaContratacao(true)
                          setWizardStep(1)
                          setWizardData((prev) => ({
                            ...prev,
                            status_contrato: 'Ativo',
                            data_contratacao: new Date().toISOString().split('T')[0],
                            data_desligamento: '',
                            setor_id: '',
                            cargo_id: '',
                            novo_setor_id: '',
                            novo_cargo_id: '',
                            necessita_experiencia: false,
                            ciclos_experiencia_ids: [],
                          }))
                        }}
                      >
                        Nova Contratação
                      </Button>
                    </div>
                  )}

                {wizardStep === 1 && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="border-b border-border pb-4 mb-4">
                      <h3 className="text-lg font-semibold text-foreground">
                        Etapa 1: Dados Pessoais
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Preencha as informações básicas do colaborador.
                      </p>
                    </div>

                    <div className="flex flex-col items-center justify-center mb-6">
                      <div className="relative group rounded-full">
                        <Avatar className="w-24 h-24 border-2 border-border shadow-sm">
                          <AvatarImage
                            src={wizardData.avatar_url || ''}
                            alt={wizardData.nome}
                            className="object-cover"
                          />
                          <AvatarFallback className="bg-muted text-muted-foreground text-2xl">
                            {wizardData.nome ? (
                              wizardData.nome.charAt(0).toUpperCase()
                            ) : (
                              <User className="h-10 w-10" />
                            )}
                          </AvatarFallback>
                        </Avatar>

                        {!isInactiveReadOnly && (
                          <label
                            htmlFor="avatar-upload"
                            className={cn(
                              'absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white transition-opacity rounded-full cursor-pointer',
                              uploadingAvatar ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                            )}
                          >
                            {uploadingAvatar ? (
                              <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                              <>
                                <Camera className="w-6 h-6 mb-1" />
                                <span className="text-[10px] font-medium">Alterar</span>
                              </>
                            )}
                          </label>
                        )}

                        <input
                          id="avatar-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleAvatarChange}
                          disabled={isInactiveReadOnly || uploadingAvatar}
                        />
                      </div>
                      {wizardData.avatar_url && !isInactiveReadOnly && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="mt-2 text-destructive hover:text-destructive hover:bg-destructive/10 h-8"
                          onClick={handleRemoveAvatar}
                          disabled={uploadingAvatar}
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                          Remover Foto
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="wiz_nome" className="text-sm">
                          Nome Completo <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="wiz_nome"
                          aria-label="Nome Completo"
                          disabled={isInactiveReadOnly}
                          className={cn(
                            'text-base',
                            wizardErrors.nome && 'border-destructive',
                            isInactiveReadOnly && 'bg-muted cursor-not-allowed',
                          )}
                          value={wizardData.nome}
                          onChange={(e) => {
                            setWizardData({ ...wizardData, nome: e.target.value })
                            if (wizardErrors.nome) setWizardErrors({ ...wizardErrors, nome: '' })
                          }}
                        />
                        <ErrorMsg message={wizardErrors.nome} />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="wiz_cpf" className="text-sm">
                          CPF <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="wiz_cpf"
                          aria-label="CPF"
                          disabled={!!wizardData.id || isInactiveReadOnly}
                          className={cn(
                            'text-base disabled:bg-muted disabled:cursor-not-allowed',
                            wizardErrors.cpf && 'border-destructive',
                          )}
                          value={wizardData.cpf}
                          onChange={(e) => {
                            setWizardData({ ...wizardData, cpf: applyCPFMask(e.target.value) })
                            if (wizardErrors.cpf) setWizardErrors({ ...wizardErrors, cpf: '' })
                          }}
                          maxLength={14}
                        />
                        <ErrorMsg message={wizardErrors.cpf} />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="wiz_telefone" className="text-sm">
                          Telefone (Opcional)
                        </Label>
                        <Input
                          id="wiz_telefone"
                          aria-label="Telefone"
                          disabled={isInactiveReadOnly}
                          className={cn(
                            'text-base',
                            wizardErrors.telefone && 'border-destructive',
                            isInactiveReadOnly && 'bg-muted cursor-not-allowed',
                          )}
                          value={wizardData.telefone}
                          onChange={(e) => {
                            setWizardData({
                              ...wizardData,
                              telefone: applyPhoneMask(e.target.value),
                            })
                            if (wizardErrors.telefone)
                              setWizardErrors({ ...wizardErrors, telefone: '' })
                          }}
                          maxLength={15}
                        />
                        <ErrorMsg message={wizardErrors.telefone} />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="wiz_email" className="text-sm">
                          E-mail (Opcional)
                        </Label>
                        <Input
                          id="wiz_email"
                          type="email"
                          aria-label="E-mail"
                          disabled={isInactiveReadOnly}
                          className={cn(
                            'text-base',
                            wizardErrors.email && 'border-destructive',
                            isInactiveReadOnly && 'bg-muted cursor-not-allowed',
                          )}
                          value={wizardData.email}
                          onChange={(e) => {
                            setWizardData({ ...wizardData, email: e.target.value })
                            if (wizardErrors.email) setWizardErrors({ ...wizardErrors, email: '' })
                          }}
                        />
                        <ErrorMsg message={wizardErrors.email} />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="wiz_grupo" className="text-sm">
                          Grupo de Permissão (Opcional)
                        </Label>
                        <Select
                          value={wizardData.grupo_id || 'none'}
                          onValueChange={(v) =>
                            setWizardData({ ...wizardData, grupo_id: v === 'none' ? '' : v })
                          }
                          disabled={isInactiveReadOnly}
                        >
                          <SelectTrigger id="wiz_grupo" className="text-base focus:ring-primary">
                            <SelectValue placeholder="Selecione um grupo" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Nenhum</SelectItem>
                            {gruposPermissao.map((g) => (
                              <SelectItem key={g.id} value={g.id}>
                                {g.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center space-x-3 pt-4 md:col-span-2 border-t border-border mt-2">
                        <Switch
                          id="wiz_eh_gestor"
                          disabled={isInactiveReadOnly}
                          checked={wizardData.eh_gestor}
                          onCheckedChange={(checked) =>
                            setWizardData({ ...wizardData, eh_gestor: checked })
                          }
                          aria-label="É Gestor?"
                          className="data-[state=checked]:bg-primary"
                        />
                        <Label
                          htmlFor="wiz_eh_gestor"
                          className="cursor-pointer font-medium text-foreground text-sm"
                        >
                          É Gestor?
                        </Label>
                      </div>
                    </div>
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="border-b border-border pb-4 mb-4">
                      <h3 className="text-lg font-semibold text-foreground">
                        Etapa 2: Contratação
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Defina as datas e status do contrato.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="wiz_data_inicio" className="text-sm">
                          Data de Início <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="wiz_data_inicio"
                          type="date"
                          aria-label="Data de Início"
                          disabled={!!wizardData.id && !isNovaContratacao}
                          className={cn(
                            'text-base disabled:bg-muted disabled:cursor-not-allowed',
                            wizardErrors.data_contratacao && 'border-destructive',
                          )}
                          value={wizardData.data_contratacao}
                          onChange={(e) => {
                            setWizardData({ ...wizardData, data_contratacao: e.target.value })
                            if (wizardErrors.data_contratacao)
                              setWizardErrors({ ...wizardErrors, data_contratacao: '' })
                          }}
                        />
                        <ErrorMsg message={wizardErrors.data_contratacao} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="wiz_data_fim" className="text-sm">
                          Data de Fim (Opcional)
                        </Label>
                        <Input
                          id="wiz_data_fim"
                          type="date"
                          aria-label="Data de Fim"
                          className="text-base"
                          value={wizardData.data_desligamento}
                          onChange={(e) => {
                            const val = e.target.value
                            setWizardData({
                              ...wizardData,
                              data_desligamento: val,
                              status_contrato: val ? 'Inativo' : wizardData.status_contrato,
                            })
                          }}
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="wiz_status" className="text-sm">
                          Status <span className="text-destructive">*</span>
                        </Label>
                        <Select
                          value={wizardData.status_contrato}
                          onValueChange={(v) =>
                            setWizardData({
                              ...wizardData,
                              status_contrato: v,
                              data_desligamento:
                                v === 'Inativo' && !wizardData.data_desligamento
                                  ? new Date().toISOString().split('T')[0]
                                  : wizardData.data_desligamento,
                            })
                          }
                        >
                          <SelectTrigger id="wiz_status" aria-label="Status" className="text-base">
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
                )}

                {wizardStep === 3 && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="border-b border-border pb-4 mb-4">
                      <h3 className="text-lg font-semibold text-foreground">Etapa 3: Setor</h3>
                      <p className="text-sm text-muted-foreground">
                        {wizardData.id && !isNovaContratacao
                          ? 'Veja o setor atual ou realize uma transferência.'
                          : 'Selecione o setor de alocação inicial.'}
                      </p>
                    </div>
                    {wizardData.id && !isNovaContratacao ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-sm">Setor Atual</Label>
                          <Input
                            disabled
                            aria-label="Setor Atual"
                            className="bg-muted cursor-not-allowed text-base"
                            value={
                              setores.find((s) => s.id === wizardData.setor_id)?.nome || 'Sem setor'
                            }
                          />
                        </div>
                        <div className="space-y-2 pt-2 border-t border-border">
                          <Label className="text-sm">Novo Setor (Opcional)</Label>
                          <Select
                            value={wizardData.novo_setor_id}
                            onValueChange={(v) =>
                              setWizardData({ ...wizardData, novo_setor_id: v })
                            }
                          >
                            <SelectTrigger
                              aria-label="Novo Setor"
                              className="text-base focus:ring-primary"
                            >
                              <SelectValue placeholder="Selecione um novo setor para transferir" />
                            </SelectTrigger>
                            <SelectContent>
                              {setores
                                .filter((s) => s.id !== wizardData.setor_id)
                                .map((s) => (
                                  <SelectItem key={s.id} value={s.id}>
                                    {s.nome}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                        {wizardData.novo_setor_id && (
                          <div className="space-y-3 pt-2">
                            <p className="text-sm font-medium text-destructive animate-in fade-in">
                              Clique em 'Mudar Setor' para confirmar a mudança
                            </p>
                            <Button
                              type="button"
                              onClick={handleOpenMudarSetor}
                              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                            >
                              Mudar Setor
                            </Button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label htmlFor="wiz_setor" className="text-sm">
                          Selecionar Setor <span className="text-destructive">*</span>
                        </Label>
                        {loading || setores.length === 0 ? (
                          <SelectSkeleton />
                        ) : (
                          <Select
                            value={wizardData.setor_id}
                            onValueChange={(v) => {
                              setWizardData({ ...wizardData, setor_id: v })
                              if (wizardErrors.setor_id)
                                setWizardErrors({ ...wizardErrors, setor_id: '' })
                            }}
                          >
                            <SelectTrigger
                              id="wiz_setor"
                              aria-label="Selecionar Setor"
                              className={cn(
                                'text-base',
                                wizardErrors.setor_id && 'border-destructive',
                              )}
                            >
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
                        )}
                        <ErrorMsg message={wizardErrors.setor_id} />
                      </div>
                    )}
                  </div>
                )}

                {wizardStep === 4 && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="border-b border-border pb-4 mb-4">
                      <h3 className="text-lg font-semibold text-foreground">Etapa 4: Cargo</h3>
                      <p className="text-sm text-muted-foreground">
                        {wizardData.id && !isNovaContratacao
                          ? 'Veja o cargo atual ou realize uma mudança.'
                          : 'Selecione o cargo inicial (filtrado pela opção "É Gestor").'}
                      </p>
                    </div>
                    {wizardData.id && !isNovaContratacao ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-sm">Cargo Atual</Label>
                          <Input
                            disabled
                            aria-label="Cargo Atual"
                            className="bg-muted cursor-not-allowed text-base"
                            value={
                              cargos.find((c) => c.id === wizardData.cargo_id)?.nome || 'Sem cargo'
                            }
                          />
                        </div>
                        <div className="space-y-2 pt-2 border-t border-border">
                          <Label className="text-sm">Novo Cargo (Opcional)</Label>
                          <Select
                            value={wizardData.novo_cargo_id}
                            onValueChange={(v) => {
                              setWizardData({ ...wizardData, novo_cargo_id: v })
                              if (wizardErrors.novo_cargo_id)
                                setWizardErrors({ ...wizardErrors, novo_cargo_id: '' })
                            }}
                          >
                            <SelectTrigger
                              aria-label="Novo Cargo"
                              className={cn(
                                'text-base focus:ring-primary',
                                wizardErrors.novo_cargo_id && 'border-destructive',
                              )}
                            >
                              <SelectValue placeholder="Selecione um novo cargo" />
                            </SelectTrigger>
                            <SelectContent>
                              {cargos
                                .filter(
                                  (c) =>
                                    c.id !== wizardData.cargo_id &&
                                    c.eh_cargo_gestao === wizardData.eh_gestor,
                                )
                                .map((c) => (
                                  <SelectItem key={c.id} value={c.id}>
                                    {c.nome}
                                  </SelectItem>
                                ))}
                              {cargos.filter(
                                (c) =>
                                  c.id !== wizardData.cargo_id &&
                                  c.eh_cargo_gestao === wizardData.eh_gestor,
                              ).length === 0 && (
                                <div className="py-2 px-2 text-sm text-muted-foreground text-center">
                                  Nenhum cargo disponível.
                                </div>
                              )}
                            </SelectContent>
                          </Select>
                          <ErrorMsg message={wizardErrors.novo_cargo_id} />
                        </div>
                        {wizardData.novo_cargo_id && (
                          <div className="space-y-3 pt-2">
                            <p className="text-sm font-medium text-destructive animate-in fade-in">
                              Clique em 'Mudar Cargo' para confirmar a mudança
                            </p>
                            <Button
                              type="button"
                              onClick={handleOpenMudarCargo}
                              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                            >
                              Mudar Cargo
                            </Button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label htmlFor="wiz_cargo" className="text-sm">
                          Selecionar Cargo <span className="text-destructive">*</span>
                        </Label>
                        {loading || cargos.length === 0 ? (
                          <SelectSkeleton />
                        ) : (
                          <Select
                            value={wizardData.cargo_id}
                            onValueChange={(v) => {
                              setWizardData({ ...wizardData, cargo_id: v })
                              if (wizardErrors.cargo_id)
                                setWizardErrors({ ...wizardErrors, cargo_id: '' })
                            }}
                          >
                            <SelectTrigger
                              id="wiz_cargo"
                              aria-label="Selecionar Cargo"
                              className={cn(
                                'text-base',
                                wizardErrors.cargo_id && 'border-destructive',
                              )}
                            >
                              <SelectValue placeholder="Selecione um cargo" />
                            </SelectTrigger>
                            <SelectContent>
                              {cargos
                                .filter((c) => c.eh_cargo_gestao === wizardData.eh_gestor)
                                .map((c) => (
                                  <SelectItem key={c.id} value={c.id}>
                                    {c.nome}
                                  </SelectItem>
                                ))}
                              {cargos.filter((c) => c.eh_cargo_gestao === wizardData.eh_gestor)
                                .length === 0 && (
                                <div className="py-2 px-2 text-sm text-muted-foreground text-center">
                                  Nenhum cargo disponível.
                                </div>
                              )}
                            </SelectContent>
                          </Select>
                        )}
                        <ErrorMsg message={wizardErrors.cargo_id} />
                      </div>
                    )}
                  </div>
                )}

                {wizardStep === 5 && (!wizardData.id || isNovaContratacao) && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="border-b border-border pb-4 mb-4">
                      <h3 className="text-lg font-semibold text-foreground">
                        Etapa 5: Experiência
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Defina se o novo colaborador necessita de avaliações de experiência.
                      </p>
                    </div>

                    <div className="space-y-4 py-4">
                      <div className="flex items-start space-x-3">
                        <Switch
                          id="wiz_nec_exp"
                          checked={wizardData.necessita_experiencia}
                          onCheckedChange={(c) =>
                            setWizardData({
                              ...wizardData,
                              necessita_experiencia: c,
                              ciclos_experiencia_ids: c ? wizardData.ciclos_experiencia_ids : [],
                            })
                          }
                          aria-label="Necessidade de Experiência"
                          className="data-[state=checked]:bg-primary mt-0.5"
                        />
                        <div className="flex flex-col gap-1">
                          <Label
                            htmlFor="wiz_nec_exp"
                            className="cursor-pointer font-medium text-sm"
                          >
                            Necessidade de Experiência
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            Adiciona avaliações de experiência ao novo vínculo.
                          </p>
                        </div>
                      </div>

                      {wizardData.necessita_experiencia && (
                        <div className="w-full space-y-2 pl-1">
                          <Label className="text-sm">
                            Ciclos de Experiência <span className="text-destructive">*</span>
                          </Label>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="outline"
                                aria-label="Selecionar Ciclos"
                                className={cn(
                                  'w-full justify-between font-normal focus:ring-primary text-base',
                                  wizardErrors.ciclos_experiencia_ids && 'border-destructive',
                                )}
                              >
                                Selecionar Ciclos <ChevronDown className="h-4 w-4 opacity-50" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-[375px] max-h-60 overflow-y-auto p-2">
                              {ciclosExperiencia.map((ciclo) => (
                                <DropdownMenuCheckboxItem
                                  key={ciclo.id}
                                  checked={wizardData.ciclos_experiencia_ids.includes(ciclo.id)}
                                  onCheckedChange={(checked) => {
                                    const current = wizardData.ciclos_experiencia_ids
                                    setWizardData({
                                      ...wizardData,
                                      ciclos_experiencia_ids: checked
                                        ? [...current, ciclo.id]
                                        : current.filter((id) => id !== ciclo.id),
                                    })
                                    if (wizardErrors.ciclos_experiencia_ids) {
                                      setWizardErrors({
                                        ...wizardErrors,
                                        ciclos_experiencia_ids: '',
                                      })
                                    }
                                  }}
                                >
                                  {ciclo.nome}
                                </DropdownMenuCheckboxItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <ErrorMsg message={wizardErrors.ciclos_experiencia_ids} />

                          {wizardData.ciclos_experiencia_ids.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {wizardData.ciclos_experiencia_ids.map((id) => {
                                const c = ciclosExperiencia.find((x) => x.id === id)
                                return c ? (
                                  <Badge
                                    key={id}
                                    variant="secondary"
                                    className="bg-primary/20 text-primary border-none font-medium text-sm"
                                  >
                                    {c.nome}
                                  </Badge>
                                ) : null
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="p-6 pt-4 border-t border-border bg-muted/10 shrink-0 flex justify-between items-center">
              <div>
                <Button
                  variant="secondary"
                  onClick={() => {
                    if (wizardStep > 1) {
                      if (wizardStep === 3 && wizardData.novo_setor_id)
                        setWizardData((prev) => ({ ...prev, novo_setor_id: '' }))
                      if (wizardStep === 4 && wizardData.novo_cargo_id)
                        setWizardData((prev) => ({ ...prev, novo_cargo_id: '' }))
                      setWizardStep((s) => s - 1)
                    } else {
                      setIsDialogOpen(false)
                    }
                  }}
                  disabled={saving}
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/80 disabled:opacity-50 disabled:bg-muted"
                >
                  {wizardStep > 1 ? 'Voltar' : 'Cancelar'}
                </Button>
              </div>
              <div>
                {wizardStep > 0 &&
                  (wizardStep < (wizardData.id && !isNovaContratacao ? 4 : 5) ? (
                    <Button
                      onClick={handleNextWizardStep}
                      disabled={saving || isInactiveReadOnly}
                      className={cn(
                        'bg-primary hover:bg-primary/90 text-primary-foreground transition-transform active:scale-[0.98]',
                        ((wizardStep === 3 &&
                          wizardData.id &&
                          !isNovaContratacao &&
                          wizardData.novo_setor_id) ||
                          (wizardStep === 4 &&
                            wizardData.id &&
                            !isNovaContratacao &&
                            wizardData.novo_cargo_id)) &&
                          'bg-muted text-muted-foreground hover:bg-muted cursor-not-allowed opacity-100',
                      )}
                    >
                      Próximo
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleSaveWizard(false)}
                      disabled={saving || isInactiveReadOnly}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground transition-transform active:scale-[0.98]"
                    >
                      {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      {wizardData.id
                        ? isNovaContratacao
                          ? 'Confirmar Recontratação'
                          : 'Salvar Alterações'
                        : 'Salvar Colaborador'}
                    </Button>
                  ))}
              </div>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isInactivateConfirmOpen} onOpenChange={setIsInactivateConfirmOpen}>
        <AlertDialogContent className="border-border shadow-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Desligamento</AlertDialogTitle>
            <AlertDialogDescription>
              Ao inativar este colaborador, seus vínculos de setor e cargo serão desativados e todas
              as avaliações pendentes serão descartadas. Deseja prosseguir com o encerramento do
              contrato?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={saving}
              className="hover:text-primary hover:bg-primary/10 border-transparent"
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleSaveWizard(true)}
              disabled={saving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Sim, Inativar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <AlertDialogContent className="border-border shadow-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Enviar Convite de Acesso</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja enviar um convite de acesso ao sistema para{' '}
              <strong>{colaboradorToInvite?.nome}</strong> através do e-mail{' '}
              <strong>{colaboradorToInvite?.email}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={saving}
              className="hover:text-primary hover:bg-primary/10 border-transparent"
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleInvite}
              disabled={saving}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Enviar Convite
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="border-border shadow-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Colaborador</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{colaboradorToDelete?.nome}</strong> do
              sistema? Esta ação removerá os dados e todo o seu histórico definitivamente e não pode
              ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-primary hover:bg-primary/10 border-transparent">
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

      {/* Modal Mudar Setor */}
      <Dialog
        open={isMudarSetorOpen}
        onOpenChange={(open) => {
          if (!saving && !open) {
            setWizardData((prev) => ({ ...prev, novo_setor_id: '' }))
            toast({ description: 'Mudança de setor cancelada' })
          }
          if (!saving) setIsMudarSetorOpen(open)
        }}
      >
        <DialogContent className="sm:max-w-[425px] p-6 bg-card border border-border shadow-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <div className="w-1.5 h-5 bg-primary rounded-sm" />
              Confirmar Mudança de Setor
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2 mb-2 p-3 bg-muted rounded-md border border-border">
              <div className="flex-1 text-center overflow-hidden">
                <p className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider">
                  Setor Atual
                </p>
                <p
                  className="font-medium text-sm truncate"
                  title={setores.find((s) => s.id === wizardData.setor_id)?.nome || 'Nenhum'}
                >
                  {setores.find((s) => s.id === wizardData.setor_id)?.nome || 'Nenhum'}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
              <div className="flex-1 text-center overflow-hidden">
                <p className="text-[11px] text-primary uppercase font-semibold tracking-wider">
                  Novo Setor
                </p>
                <p
                  className="font-medium text-sm truncate text-primary"
                  title={setores.find((s) => s.id === mudarSetorData.setor_id)?.nome || ''}
                >
                  {setores.find((s) => s.id === mudarSetorData.setor_id)?.nome}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 py-2 border-t border-border mt-2">
              <div className="flex items-start space-x-3">
                <Switch
                  id="mud_setor_nec_exp"
                  checked={mudarSetorData.necessita_experiencia}
                  onCheckedChange={(c) =>
                    setMudarSetorData({
                      ...mudarSetorData,
                      necessita_experiencia: c,
                      ciclos_experiencia_ids: c ? mudarSetorData.ciclos_experiencia_ids : [],
                    })
                  }
                  aria-label="Necessidade de Experiência"
                  className="data-[state=checked]:bg-primary mt-0.5"
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="mud_setor_nec_exp" className="cursor-pointer font-medium text-sm">
                    Necessidade de Experiência
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Adiciona avaliações de experiência ao novo vínculo.
                  </p>
                </div>
              </div>

              {mudarSetorData.necessita_experiencia && (
                <div className="w-full space-y-2 pl-1">
                  <Label className="text-sm">
                    Ciclos de Experiência <span className="text-destructive">*</span>
                  </Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        aria-label="Selecionar Ciclos"
                        className="w-full justify-between font-normal focus:ring-primary text-base"
                      >
                        Selecionar Ciclos <ChevronDown className="h-4 w-4 opacity-50" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[375px] max-h-60 overflow-y-auto p-2">
                      {ciclosExperiencia.map((ciclo) => (
                        <DropdownMenuCheckboxItem
                          key={ciclo.id}
                          checked={mudarSetorData.ciclos_experiencia_ids.includes(ciclo.id)}
                          onCheckedChange={(checked) => {
                            const current = mudarSetorData.ciclos_experiencia_ids
                            setMudarSetorData({
                              ...mudarSetorData,
                              ciclos_experiencia_ids: checked
                                ? [...current, ciclo.id]
                                : current.filter((id) => id !== ciclo.id),
                            })
                          }}
                        >
                          {ciclo.nome}
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {mudarSetorData.ciclos_experiencia_ids.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {mudarSetorData.ciclos_experiencia_ids.map((id) => {
                        const c = ciclosExperiencia.find((x) => x.id === id)
                        return c ? (
                          <Badge
                            key={id}
                            variant="secondary"
                            className="bg-primary/20 text-primary border-none font-medium text-sm"
                          >
                            {c.nome}
                          </Badge>
                        ) : null
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-start space-x-3 mt-2">
                <Switch
                  id="mud_setor_data_base"
                  checked={mudarSetorData.atualiza_data_ciclo_recorrente}
                  onCheckedChange={(c) =>
                    setMudarSetorData({ ...mudarSetorData, atualiza_data_ciclo_recorrente: c })
                  }
                  aria-label="Atualizar Data Base Recorrente"
                  className="data-[state=checked]:bg-primary mt-0.5"
                />
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor="mud_setor_data_base"
                    className="cursor-pointer font-medium text-sm"
                  >
                    Atualizar Data Base Recorrente
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Opcional. Reinicia a contagem de ciclos usando a data atual.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsMudarSetorOpen(false)
                setWizardData((prev) => ({ ...prev, novo_setor_id: '' }))
                toast({ description: 'Mudança de setor cancelada' })
              }}
              disabled={saving}
              className="text-muted-foreground hover:text-primary hover:bg-primary/10 border-transparent"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleMudarSetor}
              disabled={saving}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirmar Mudança
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Mudar Cargo */}
      <Dialog
        open={isMudarCargoOpen}
        onOpenChange={(open) => {
          if (!saving && !open) {
            setWizardData((prev) => ({ ...prev, novo_cargo_id: '' }))
            toast({ description: 'Mudança de cargo cancelada' })
          }
          if (!saving) setIsMudarCargoOpen(open)
        }}
      >
        <DialogContent className="sm:max-w-[425px] p-6 bg-card border border-border shadow-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <div className="w-1.5 h-5 bg-primary rounded-sm" />
              Confirmar Mudança de Cargo
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2 mb-2 p-3 bg-muted rounded-md border border-border">
              <div className="flex-1 text-center overflow-hidden">
                <p className="text-[11px] text-muted-foreground uppercase font-semibold tracking-wider">
                  Cargo Atual
                </p>
                <p
                  className="font-medium text-sm truncate"
                  title={cargos.find((c) => c.id === wizardData.cargo_id)?.nome || 'Nenhum'}
                >
                  {cargos.find((c) => c.id === wizardData.cargo_id)?.nome || 'Nenhum'}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
              <div className="flex-1 text-center overflow-hidden">
                <p className="text-[11px] text-primary uppercase font-semibold tracking-wider">
                  Novo Cargo
                </p>
                <p
                  className="font-medium text-sm truncate text-primary"
                  title={cargos.find((c) => c.id === mudarCargoData.cargo_id)?.nome || ''}
                >
                  {cargos.find((c) => c.id === mudarCargoData.cargo_id)?.nome}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 py-2 border-t border-border mt-2">
              <div className="flex items-start space-x-3">
                <Switch
                  id="mud_cargo_nec_exp"
                  checked={mudarCargoData.necessita_experiencia}
                  onCheckedChange={(c) =>
                    setMudarCargoData({
                      ...mudarCargoData,
                      necessita_experiencia: c,
                      ciclos_experiencia_ids: c ? mudarCargoData.ciclos_experiencia_ids : [],
                    })
                  }
                  aria-label="Necessidade de Experiência"
                  className="data-[state=checked]:bg-primary mt-0.5"
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="mud_cargo_nec_exp" className="cursor-pointer font-medium text-sm">
                    Necessidade de Experiência
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Adiciona avaliações de experiência ao novo vínculo.
                  </p>
                </div>
              </div>

              {mudarCargoData.necessita_experiencia && (
                <div className="w-full space-y-2 pl-1">
                  <Label className="text-sm">
                    Ciclos de Experiência <span className="text-destructive">*</span>
                  </Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        aria-label="Selecionar Ciclos"
                        className="w-full justify-between font-normal focus:ring-primary text-base"
                      >
                        Selecionar Ciclos <ChevronDown className="h-4 w-4 opacity-50" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[375px] max-h-60 overflow-y-auto p-2">
                      {ciclosExperiencia.map((ciclo) => (
                        <DropdownMenuCheckboxItem
                          key={ciclo.id}
                          checked={mudarCargoData.ciclos_experiencia_ids.includes(ciclo.id)}
                          onCheckedChange={(checked) => {
                            const current = mudarCargoData.ciclos_experiencia_ids
                            setMudarCargoData({
                              ...mudarCargoData,
                              ciclos_experiencia_ids: checked
                                ? [...current, ciclo.id]
                                : current.filter((id) => id !== ciclo.id),
                            })
                          }}
                        >
                          {ciclo.nome}
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {mudarCargoData.ciclos_experiencia_ids.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {mudarCargoData.ciclos_experiencia_ids.map((id) => {
                        const c = ciclosExperiencia.find((x) => x.id === id)
                        return c ? (
                          <Badge
                            key={id}
                            variant="secondary"
                            className="bg-primary/20 text-primary border-none font-medium text-sm"
                          >
                            {c.nome}
                          </Badge>
                        ) : null
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-start space-x-3 mt-2">
                <Switch
                  id="mud_cargo_data_base"
                  checked={mudarCargoData.atualiza_data_ciclo_recorrente}
                  onCheckedChange={(c) =>
                    setMudarCargoData({ ...mudarCargoData, atualiza_data_ciclo_recorrente: c })
                  }
                  aria-label="Atualizar Data Base Recorrente"
                  className="data-[state=checked]:bg-primary mt-0.5"
                />
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor="mud_cargo_data_base"
                    className="cursor-pointer font-medium text-sm"
                  >
                    Atualizar Data Base Recorrente
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Opcional. Reinicia a contagem de ciclos usando a data atual.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsMudarCargoOpen(false)
                setWizardData((prev) => ({ ...prev, novo_cargo_id: '' }))
                toast({ description: 'Mudança de cargo cancelada' })
              }}
              disabled={saving}
              className="text-muted-foreground hover:text-primary hover:bg-primary/10 border-transparent"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleMudarCargo}
              disabled={saving}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirmar Mudança
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
