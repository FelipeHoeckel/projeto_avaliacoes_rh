import { useState, useEffect, useMemo } from 'react'
import {
  Plus,
  Search,
  MoreVertical,
  Edit2,
  Trash2,
  Loader2,
  Briefcase,
  ShieldCheck,
  User,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  AlertCircle,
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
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

const isPastOrToday = (dateStr: string | null) => {
  if (!dateStr) return false
  const todayStr = new Date().toISOString().split('T')[0]
  return dateStr <= todayStr
}

type FormData = {
  id?: string
  nome: string
  cpf: string
  email: string
  telefone: string
  eh_gestor: boolean
}

const emptyForm: FormData = {
  nome: '',
  cpf: '',
  email: '',
  telefone: '',
  eh_gestor: false,
}

type Contract = {
  id?: string
  colaborador_id?: string
  data_contratacao: string
  data_desligamento: string | null
  status?: string
}

type CargoHistory = {
  id?: string
  colaborador_id?: string
  descritivo_funcao_id: string
  data_ingresso: string
  status?: string
  necessita_experiencia?: boolean
  atualiza_data_ciclo_recorrente?: boolean
  ciclos_experiencia_ids?: string[]
  descritivos_funcao?: { id: string; nome: string; eh_cargo_gestao: boolean }
}

type SetorHistory = {
  id?: string
  colaborador_id?: string
  setor_id: string
  data_ingresso: string
  status?: string
  necessita_experiencia?: boolean
  atualiza_data_ciclo_recorrente?: boolean
  ciclos_experiencia_ids?: string[]
  setores?: { id: string; nome: string }
}

const defaultWizardData = {
  nome: '',
  cpf: '',
  email: '',
  telefone: '',
  eh_gestor: false,
  data_contratacao: '',
  data_desligamento: '',
  status_contrato: 'Ativo',
  setor_id: '',
  cargo_id: '',
  necessita_experiencia: false,
  ciclos_experiencia_ids: [] as string[],
}

function ErrorMsg({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div className="flex items-center gap-1.5 text-destructive mt-1 text-sm animate-in fade-in slide-in-from-top-1">
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span>{message}</span>
      {/* Modal Mudar Setor */}
      <Dialog open={isMudarSetorOpen} onOpenChange={(open) => !saving && setIsMudarSetorOpen(open)}>
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              Mudar Setor e Cargo
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>
                Novo Setor <span className="text-destructive">*</span>
              </Label>
              <Select
                value={mudarSetorData.setor_id}
                onValueChange={(v) => setMudarSetorData({ ...mudarSetorData, setor_id: v })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione o novo setor" />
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

            <div className="space-y-2">
              <Label>
                Novo Cargo <span className="text-destructive">*</span>
              </Label>
              <Select
                value={mudarSetorData.cargo_id}
                onValueChange={(v) => setMudarSetorData({ ...mudarSetorData, cargo_id: v })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione o novo cargo" />
                </SelectTrigger>
                <SelectContent>
                  {cargos
                    .filter((c) => c.eh_cargo_gestao === formData.eh_gestor)
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                  {cargos.filter((c) => c.eh_cargo_gestao === formData.eh_gestor).length === 0 && (
                    <div className="py-2 px-2 text-sm text-muted-foreground text-center">
                      Nenhum cargo disponível.
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-4 py-2 border-t mt-2">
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
                  className="data-[state=checked]:bg-[#ea5543] mt-0.5"
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="mud_setor_nec_exp" className="cursor-pointer font-medium">
                    Necessita Experiência
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Adiciona avaliações de experiência ao novo vínculo.
                  </p>
                </div>
              </div>

              {mudarSetorData.necessita_experiencia && (
                <div className="w-full space-y-2 pl-1">
                  <Label>
                    Ciclos de Experiência <span className="text-destructive">*</span>
                  </Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between font-normal focus:ring-[#ea5543]"
                      >
                        Selecionar Ciclos <ChevronDown className="h-4 w-4 opacity-50" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[375px] max-h-60 overflow-y-auto p-2">
                      {ciclosExperiencia.map((ciclo) => {
                        const isSelected = mudarSetorData.ciclos_experiencia_ids.includes(ciclo.id)
                        return (
                          <DropdownMenuCheckboxItem
                            key={ciclo.id}
                            checked={isSelected}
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
                        )
                      })}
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
                            className="bg-[#f9c3ad]/30 text-[#ea5543] border-none font-medium"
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
                  className="data-[state=checked]:bg-[#ea5543] mt-0.5"
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="mud_setor_data_base" className="cursor-pointer font-medium">
                    Atualizar Data Base Recorrente
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Opcional. Reinicia a contagem de ciclos recorrentes usando a data de hoje como
                    base.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsMudarSetorOpen(false)}
              disabled={saving}
              className="text-[#6b7280] hover:text-[#ea5543] hover:bg-[#ea5543]/10 border-transparent"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleMudarSetor}
              disabled={saving}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirmar Mudança
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Mudar Cargo */}
      <Dialog open={isMudarCargoOpen} onOpenChange={(open) => !saving && setIsMudarCargoOpen(open)}>
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              Mudar Cargo
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>
                Novo Cargo <span className="text-destructive">*</span>
              </Label>
              <Select
                value={mudarCargoData.cargo_id}
                onValueChange={(v) => setMudarCargoData({ ...mudarCargoData, cargo_id: v })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione o novo cargo" />
                </SelectTrigger>
                <SelectContent>
                  {cargos
                    .filter((c) => c.eh_cargo_gestao === formData.eh_gestor)
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                  {cargos.filter((c) => c.eh_cargo_gestao === formData.eh_gestor).length === 0 && (
                    <div className="py-2 px-2 text-sm text-muted-foreground text-center">
                      Nenhum cargo disponível.
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-4 py-2 border-t mt-2">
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
                  className="data-[state=checked]:bg-[#ea5543] mt-0.5"
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="mud_cargo_nec_exp" className="cursor-pointer font-medium">
                    Necessita Experiência
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Adiciona avaliações de experiência ao novo vínculo.
                  </p>
                </div>
              </div>

              {mudarCargoData.necessita_experiencia && (
                <div className="w-full space-y-2 pl-1">
                  <Label>
                    Ciclos de Experiência <span className="text-destructive">*</span>
                  </Label>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-between font-normal focus:ring-[#ea5543]"
                      >
                        Selecionar Ciclos <ChevronDown className="h-4 w-4 opacity-50" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[375px] max-h-60 overflow-y-auto p-2">
                      {ciclosExperiencia.map((ciclo) => {
                        const isSelected = mudarCargoData.ciclos_experiencia_ids.includes(ciclo.id)
                        return (
                          <DropdownMenuCheckboxItem
                            key={ciclo.id}
                            checked={isSelected}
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
                        )
                      })}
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
                            className="bg-[#f9c3ad]/30 text-[#ea5543] border-none font-medium"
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
                  className="data-[state=checked]:bg-[#ea5543] mt-0.5"
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="mud_cargo_data_base" className="cursor-pointer font-medium">
                    Atualizar Data Base Recorrente
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Opcional. Reinicia a contagem de ciclos recorrentes usando a data de hoje como
                    base.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsMudarCargoOpen(false)}
              disabled={saving}
              className="text-[#6b7280] hover:text-[#ea5543] hover:bg-[#ea5543]/10 border-transparent"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleMudarCargo}
              disabled={saving}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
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

export default function ColaboradoresTab() {
  const { toast } = useToast()
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [cargos, setCargos] = useState<any[]>([])
  const [setores, setSetores] = useState<any[]>([])
  const [ciclosExperiencia, setCiclosExperiencia] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterCargo, setFilterCargo] = useState('Todos')
  const [filterSetor, setFilterSetor] = useState('Todos')
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(
    null,
  )

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('details')
  const [formData, setFormData] = useState<FormData>(emptyForm)
  const [wizardStep, setWizardStep] = useState(1)
  const [wizardData, setWizardData] = useState(defaultWizardData)
  const [wizardErrors, setWizardErrors] = useState<Record<string, string>>({})

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [colaboradorToDelete, setColaboradorToDelete] = useState<any>(null)

  const [contracts, setContracts] = useState<Contract[]>([])
  const [loadingContracts, setLoadingContracts] = useState(false)
  const [isContractDialogOpen, setIsContractDialogOpen] = useState(false)
  const [contractFormData, setContractFormData] = useState<Partial<Contract>>({})
  const [contractToDelete, setContractToDelete] = useState<string | null>(null)

  const [cargoHistories, setCargoHistories] = useState<CargoHistory[]>([])
  const [loadingCargoHist, setLoadingCargoHist] = useState(false)
  const [isCargoHistDialogOpen, setIsCargoHistDialogOpen] = useState(false)
  const [cargoHistFormData, setCargoHistFormData] = useState<Partial<CargoHistory>>({})
  const [cargoHistToDelete, setCargoHistToDelete] = useState<string | null>(null)

  const [isMudarSetorOpen, setIsMudarSetorOpen] = useState(false)
  const [mudarSetorData, setMudarSetorData] = useState({
    setor_id: '',
    cargo_id: '',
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

  const [setorHistories, setSetorHistories] = useState<SetorHistory[]>([])
  const [loadingSetorHist, setLoadingSetorHist] = useState(false)
  const [isSetorHistDialogOpen, setIsSetorHistDialogOpen] = useState(false)
  const [setorHistFormData, setSetorHistFormData] = useState<Partial<SetorHistory>>({})
  const [setorHistToDelete, setSetorHistToDelete] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    const [resColab, resCargos, resSetores, resCiclos] = await Promise.all([
      supabase
        .from('colaboradores')
        .select(`
          *,
          historico_cargos(id, data_ingresso, descritivo_funcao_id, status, necessita_experiencia, ciclos_experiencia_ids, descritivos_funcao(id, nome, eh_cargo_gestao)),
          historico_setores(id, data_ingresso, setor_id, status, necessita_experiencia, ciclos_experiencia_ids, setores(id, nome)),
          proximas_avaliacoes(proxima_data_avaliacao, status)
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
    ])

    if (resColab.error) {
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

        const rastreamentos = (c.proximas_avaliacoes || [])
          .filter((r: any) => r.status === 'Pendente' && r.proxima_data_avaliacao)
          .sort((a: any, b: any) =>
            a.proxima_data_avaliacao.localeCompare(b.proxima_data_avaliacao),
          )

        const nextEval = rastreamentos[0] || null

        return {
          ...c,
          latestCargo: activeCargo,
          latestSetor: activeSetor,
          nextEvaluationDate: nextEval?.proxima_data_avaliacao || null,
          nextEvaluationCycle: null,
        }
      })
      setColaboradores(mapped)
    }
    if (resCargos.data) setCargos(resCargos.data)
    if (resSetores.data) setSetores(resSetores.data)
    if (resCiclos.data) setCiclosExperiencia(resCiclos.data)

    setLoading(false)
  }

  const loadAllHistories = async (colaboradorId: string) => {
    setLoadingContracts(true)
    const { data: dContracts } = await supabase
      .from('historico_contratos')
      .select('*')
      .eq('colaborador_id', colaboradorId)
      .order('data_contratacao', { ascending: false })
    if (dContracts) setContracts(dContracts)
    setLoadingContracts(false)

    setLoadingCargoHist(true)
    const { data: dCargos } = await supabase
      .from('historico_cargos')
      .select('*, descritivos_funcao(id, nome, eh_cargo_gestao)')
      .eq('colaborador_id', colaboradorId)
      .order('data_ingresso', { ascending: false })
    if (dCargos) setCargoHistories(dCargos)
    setLoadingCargoHist(false)

    setLoadingSetorHist(true)
    const { data: dSetores } = await supabase
      .from('historico_setores')
      .select('*, setores(id, nome)')
      .eq('colaborador_id', colaboradorId)
      .order('data_ingresso', { ascending: false })
    if (dSetores) setSetorHistories(dSetores as any)
    setLoadingSetorHist(false)
  }

  const checkSectorHasActiveGestor = async (sectorId: string, excludeColabId?: string) => {
    const { data: possibleManagers } = await supabase
      .from('colaboradores')
      .select(`
        id,
        historico_contratos ( data_desligamento, data_contratacao, status ),
        historico_setores ( setor_id, data_ingresso, status )
      `)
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

      return matchSearch && matchCargo && matchSetor
    })
  }, [colaboradores, searchTerm, filterCargo, filterSetor])

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc'
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc'
    }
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

  const openDialog = (colab?: any) => {
    setActiveTab('details')
    if (colab) {
      setFormData({
        id: colab.id,
        nome: colab.nome,
        cpf: colab.cpf || '',
        email: colab.email || '',
        telefone: colab.telefone || '',
        eh_gestor: colab.eh_gestor || false,
      })
      loadAllHistories(colab.id)
    } else {
      setFormData({ ...emptyForm })
      setWizardStep(1)
      setWizardData(defaultWizardData)
      setWizardErrors({})
      setContracts([])
      setCargoHistories([])
      setSetorHistories([])
    }
    setIsDialogOpen(true)
  }

  const handleNextWizardStep = async () => {
    const errors: Record<string, string> = {}
    if (wizardStep === 1) {
      if (!wizardData.nome.trim()) errors.nome = 'O Nome é obrigatório.'
      if (!wizardData.cpf) errors.cpf = 'O CPF é obrigatório.'
      if (!wizardData.email) errors.email = 'O E-mail é obrigatório.'
      if (!wizardData.telefone) errors.telefone = 'O Telefone é obrigatório.'

      const rawCpf = wizardData.cpf.replace(/\D/g, '')
      if (rawCpf && !isValidCPF(rawCpf)) {
        errors.cpf = 'CPF com formato inválido.'
      }
      if (wizardData.email && !isValidEmail(wizardData.email)) {
        errors.email = 'E-mail com formato inválido.'
      }

      if (Object.keys(errors).length > 0) {
        setWizardErrors(errors)
        return
      }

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
    } else if (wizardStep === 2) {
      if (!wizardData.data_contratacao) errors.data_contratacao = 'Data de Início é obrigatória.'
      if (Object.keys(errors).length > 0) {
        setWizardErrors(errors)
        return
      }
    } else if (wizardStep === 3) {
      if (!wizardData.setor_id) errors.setor_id = 'Selecione um setor.'
      if (Object.keys(errors).length > 0) {
        setWizardErrors(errors)
        return
      }
      if (wizardData.eh_gestor) {
        setSaving(true)
        const hasGestor = await checkSectorHasActiveGestor(wizardData.setor_id)
        setSaving(false)
        if (hasGestor) {
          setWizardErrors({ setor_id: 'Este setor já possui um gestor responsável.' })
          return
        }
      }
    } else if (wizardStep === 4) {
      if (!wizardData.cargo_id) errors.cargo_id = 'Selecione um cargo.'
      if (Object.keys(errors).length > 0) {
        setWizardErrors(errors)
        return
      }
    }
    setWizardErrors({})
    setWizardStep((s) => s + 1)
  }

  const handleSaveWizard = async () => {
    const errors: Record<string, string> = {}
    if (wizardData.necessita_experiencia && wizardData.ciclos_experiencia_ids.length === 0) {
      errors.ciclos = 'Selecione pelo menos um ciclo de experiência.'
      setWizardErrors(errors)
      return
    }
    setWizardErrors({})

    setSaving(true)

    const payload = {
      nome: wizardData.nome.trim(),
      cpf: wizardData.cpf.replace(/\D/g, ''),
      email: wizardData.email.trim(),
      telefone: wizardData.telefone.replace(/\D/g, ''),
      eh_gestor: wizardData.eh_gestor,
      data_inicio: wizardData.data_contratacao,
      data_fim: wizardData.data_desligamento || undefined,
      status: wizardData.status_contrato,
      setor_id: wizardData.setor_id,
      cargo_id: wizardData.cargo_id,
      necessidade_experiencia: wizardData.necessita_experiencia,
      ciclos_selecionados: wizardData.ciclos_experiencia_ids,
    }

    const { data, error } = await supabase.functions.invoke('create-colaborador-completo', {
      body: payload,
    })

    if (error || data?.error) {
      toast({
        title: 'Erro',
        description: error?.message || data?.error || 'Falha ao salvar colaborador.',
        variant: 'destructive',
      })
      setSaving(false)
      return
    }

    toast({ title: 'Sucesso', description: 'Colaborador cadastrado com sucesso.' })
    setIsDialogOpen(false)
    fetchData()
    setSaving(false)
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
      eh_gestor: formData.eh_gestor,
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

    const payload: any = {
      colaborador_id: formData.id!,
      data_contratacao: contractFormData.data_contratacao,
      data_desligamento: contractFormData.data_desligamento || null,
      status: contractFormData.status || 'Ativo',
    }
    if (contractFormData.id) {
      payload.id = contractFormData.id
    }

    const { data, error } = await supabase.functions.invoke('manage-history', {
      body: { table: 'historico_contratos', record: payload },
    })

    if (error || data?.error) {
      toast({
        title: 'Erro',
        description: error?.message || data?.error || 'Falha ao salvar contrato.',
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Sucesso',
        description: contractFormData.id
          ? 'Contrato atualizado com sucesso.'
          : 'Novo contrato registrado com sucesso.',
      })
      setIsContractDialogOpen(false)
      loadAllHistories(formData.id!)
    }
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

  const handleSaveCargoHist = async () => {
    if (!cargoHistFormData.data_ingresso || !cargoHistFormData.descritivo_funcao_id) {
      toast({
        title: 'Atenção',
        description: 'Data de Ingresso e Cargo são obrigatórios.',
        variant: 'destructive',
      })
      return
    }

    const selectedCargo = cargos.find((c) => c.id === cargoHistFormData.descritivo_funcao_id)
    if (selectedCargo && selectedCargo.eh_cargo_gestao !== formData.eh_gestor) {
      toast({
        title: 'Atenção',
        description: formData.eh_gestor
          ? 'Colaboradores marcados como gestores só podem ter cargos de gestão.'
          : 'Colaboradores não marcados como gestores não podem ter cargos de gestão.',
        className:
          'bg-[#ea5543] text-white border-[#ee725f] shadow-[0_4px_12px_rgba(249,195,173,0.3)]',
      })
      return
    }

    if (
      cargoHistFormData.necessita_experiencia &&
      (!cargoHistFormData.ciclos_experiencia_ids ||
        cargoHistFormData.ciclos_experiencia_ids.length === 0)
    ) {
      toast({
        title: 'Atenção',
        description: 'Selecione pelo menos um ciclo de experiência.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)

    const payload: any = {
      colaborador_id: formData.id!,
      data_ingresso: cargoHistFormData.data_ingresso,
      descritivo_funcao_id: cargoHistFormData.descritivo_funcao_id,
      status: cargoHistFormData.status || 'Ativo',
      necessita_experiencia: cargoHistFormData.necessita_experiencia || false,
      atualiza_data_ciclo_recorrente: cargoHistFormData.atualiza_data_ciclo_recorrente || false,
      ciclos_experiencia_ids: cargoHistFormData.necessita_experiencia
        ? cargoHistFormData.ciclos_experiencia_ids || []
        : [],
    }
    if (cargoHistFormData.id) {
      payload.id = cargoHistFormData.id
    }

    const { data, error } = await supabase.functions.invoke('manage-history', {
      body: { table: 'historico_cargos', record: payload },
    })

    if (error || data?.error) {
      toast({
        title: 'Erro',
        description: error?.message || data?.error || 'Falha ao salvar histórico de cargo.',
        variant: 'destructive',
      })
    } else {
      if (payload.status === 'Ativo') {
        const savedRecord = data?.data || payload
        if (payload.necessita_experiencia) {
          await supabase.functions.invoke('create-experience-evaluations', {
            body: { table: 'historico_cargos', record: savedRecord },
          })
        }
        await supabase.functions.invoke('create-recurrent-evaluations', {
          body: { table: 'historico_cargos', record: savedRecord },
        })
      }

      toast({
        title: 'Sucesso',
        description: cargoHistFormData.id
          ? 'Histórico de cargo atualizado.'
          : 'Novo histórico de cargo registrado.',
      })
      setIsCargoHistDialogOpen(false)
      loadAllHistories(formData.id!)
      fetchData()
    }
    setSaving(false)
  }

  const confirmDeleteCargoHist = async () => {
    if (!cargoHistToDelete) return
    setSaving(true)
    const { error } = await supabase.from('historico_cargos').delete().eq('id', cargoHistToDelete)
    if (error) toast({ title: 'Erro', description: 'Falha ao excluir.', variant: 'destructive' })
    else toast({ title: 'Removido', description: 'Histórico removido com sucesso.' })
    loadAllHistories(formData.id!)
    fetchData()
    setSaving(false)
    setCargoHistToDelete(null)
  }

  const handleSaveSetorHist = async () => {
    if (!setorHistFormData.data_ingresso || !setorHistFormData.setor_id) {
      toast({
        title: 'Atenção',
        description: 'Data de Ingresso e Setor são obrigatórios.',
        variant: 'destructive',
      })
      return
    }

    const isAtivo = setorHistFormData.status === 'Ativo'

    if (formData.eh_gestor && isAtivo) {
      const hasGestor = await checkSectorHasActiveGestor(setorHistFormData.setor_id, formData.id)
      if (hasGestor) {
        toast({
          title: 'Validação',
          description:
            'Este setor já possui um gestor responsável. Um setor pode ter apenas um gestor.',
          className:
            'bg-[#ea5543] text-white border-[#ee725f] shadow-[0_4px_12px_rgba(249,195,173,0.3)]',
        })
        return
      }
    }

    if (
      setorHistFormData.necessita_experiencia &&
      (!setorHistFormData.ciclos_experiencia_ids ||
        setorHistFormData.ciclos_experiencia_ids.length === 0)
    ) {
      toast({
        title: 'Atenção',
        description: 'Selecione pelo menos um ciclo de experiência.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)

    const payload: any = {
      colaborador_id: formData.id!,
      data_ingresso: setorHistFormData.data_ingresso,
      setor_id: setorHistFormData.setor_id,
      status: setorHistFormData.status || 'Ativo',
      necessita_experiencia: setorHistFormData.necessita_experiencia || false,
      atualiza_data_ciclo_recorrente: setorHistFormData.atualiza_data_ciclo_recorrente || false,
      ciclos_experiencia_ids: setorHistFormData.necessita_experiencia
        ? setorHistFormData.ciclos_experiencia_ids || []
        : [],
    }
    if (setorHistFormData.id) {
      payload.id = setorHistFormData.id
    }

    const { data, error } = await supabase.functions.invoke('manage-history', {
      body: { table: 'historico_setores', record: payload },
    })

    if (error || data?.error) {
      toast({
        title: 'Erro',
        description: error?.message || data?.error || 'Falha ao salvar histórico de setor.',
        variant: 'destructive',
      })
    } else {
      if (payload.status === 'Ativo') {
        const savedRecord = data?.data || payload
        if (payload.necessita_experiencia) {
          await supabase.functions.invoke('create-experience-evaluations', {
            body: { table: 'historico_setores', record: savedRecord },
          })
        }
        await supabase.functions.invoke('create-recurrent-evaluations', {
          body: { table: 'historico_setores', record: savedRecord },
        })
      }

      toast({
        title: 'Sucesso',
        description: setorHistFormData.id
          ? 'Histórico de setor atualizado.'
          : 'Novo histórico de setor registrado.',
      })
      setIsSetorHistDialogOpen(false)
      loadAllHistories(formData.id!)
      fetchData()
    }
    setSaving(false)
  }

  const confirmDeleteSetorHist = async () => {
    if (!setorHistToDelete) return
    setSaving(true)
    const { error } = await supabase.from('historico_setores').delete().eq('id', setorHistToDelete)
    if (error) toast({ title: 'Erro', description: 'Falha ao excluir.', variant: 'destructive' })
    else toast({ title: 'Removido', description: 'Histórico removido com sucesso.' })
    loadAllHistories(formData.id!)
    fetchData()
    setSaving(false)
    setSetorHistToDelete(null)
  }

  const handleOpenMudarSetor = () => {
    setMudarSetorData({
      setor_id: '',
      cargo_id: '',
      necessita_experiencia: false,
      ciclos_experiencia_ids: [],
      atualiza_data_ciclo_recorrente: false,
    })
    setIsMudarSetorOpen(true)
  }

  const handleMudarSetor = async () => {
    if (!mudarSetorData.setor_id) {
      toast({
        title: 'Atenção',
        description: 'O Novo Setor é obrigatório.',
        variant: 'destructive',
      })
      return
    }
    if (!mudarSetorData.cargo_id) {
      toast({
        title: 'Atenção',
        description: 'O Novo Cargo é obrigatório.',
        variant: 'destructive',
      })
      return
    }
    if (
      mudarSetorData.necessita_experiencia &&
      mudarSetorData.ciclos_experiencia_ids.length === 0
    ) {
      toast({
        title: 'Atenção',
        description: 'Selecione pelo menos um ciclo de experiência.',
        variant: 'destructive',
      })
      return
    }

    if (formData.eh_gestor) {
      const hasGestor = await checkSectorHasActiveGestor(mudarSetorData.setor_id, formData.id)
      if (hasGestor) {
        toast({
          title: 'Validação',
          description: 'Este setor já possui um gestor responsável.',
          className: 'bg-[#ea5543] text-white border-[#ee725f]',
        })
        return
      }
    }

    setSaving(true)
    const today = new Date().toISOString().split('T')[0]

    const payloadSetor = {
      colaborador_id: formData.id!,
      data_ingresso: today,
      setor_id: mudarSetorData.setor_id,
      status: 'Ativo',
      necessita_experiencia: mudarSetorData.necessita_experiencia,
      atualiza_data_ciclo_recorrente: mudarSetorData.atualiza_data_ciclo_recorrente,
      ciclos_experiencia_ids: mudarSetorData.necessita_experiencia
        ? mudarSetorData.ciclos_experiencia_ids
        : [],
    }

    const resSetor = await supabase.functions.invoke('manage-history', {
      body: { table: 'historico_setores', record: payloadSetor },
    })

    if (resSetor.error || resSetor.data?.error) {
      toast({
        title: 'Erro',
        description: resSetor.error?.message || resSetor.data?.error || 'Falha ao mudar setor.',
        variant: 'destructive',
      })
      setSaving(false)
      return
    }

    if (payloadSetor.necessita_experiencia) {
      await supabase.functions.invoke('create-experience-evaluations', {
        body: { table: 'historico_setores', record: resSetor.data?.data || payloadSetor },
      })
    }
    await supabase.functions.invoke('create-recurrent-evaluations', {
      body: { table: 'historico_setores', record: resSetor.data?.data || payloadSetor },
    })

    const payloadCargo = {
      colaborador_id: formData.id!,
      data_ingresso: today,
      descritivo_funcao_id: mudarSetorData.cargo_id,
      status: 'Ativo',
      necessita_experiencia: mudarSetorData.necessita_experiencia,
      atualiza_data_ciclo_recorrente: mudarSetorData.atualiza_data_ciclo_recorrente,
      ciclos_experiencia_ids: mudarSetorData.necessita_experiencia
        ? mudarSetorData.ciclos_experiencia_ids
        : [],
    }

    const resCargo = await supabase.functions.invoke('manage-history', {
      body: { table: 'historico_cargos', record: payloadCargo },
    })

    if (resCargo.error || resCargo.data?.error) {
      toast({
        title: 'Erro',
        description: resCargo.error?.message || resCargo.data?.error || 'Falha ao mudar cargo.',
        variant: 'destructive',
      })
      setSaving(false)
      return
    }

    if (payloadCargo.necessita_experiencia) {
      await supabase.functions.invoke('create-experience-evaluations', {
        body: { table: 'historico_cargos', record: resCargo.data?.data || payloadCargo },
      })
    }
    await supabase.functions.invoke('create-recurrent-evaluations', {
      body: { table: 'historico_cargos', record: resCargo.data?.data || payloadCargo },
    })

    toast({ title: 'Sucesso', description: 'Setor e cargo alterados com sucesso.' })
    setIsMudarSetorOpen(false)
    loadAllHistories(formData.id!)
    fetchData()
    setSaving(false)
  }

  const handleOpenMudarCargo = () => {
    setMudarCargoData({
      cargo_id: '',
      necessita_experiencia: false,
      ciclos_experiencia_ids: [],
      atualiza_data_ciclo_recorrente: false,
    })
    setIsMudarCargoOpen(true)
  }

  const handleMudarCargo = async () => {
    if (!mudarCargoData.cargo_id) {
      toast({
        title: 'Atenção',
        description: 'O Novo Cargo é obrigatório.',
        variant: 'destructive',
      })
      return
    }
    if (
      mudarCargoData.necessita_experiencia &&
      mudarCargoData.ciclos_experiencia_ids.length === 0
    ) {
      toast({
        title: 'Atenção',
        description: 'Selecione pelo menos um ciclo de experiência.',
        variant: 'destructive',
      })
      return
    }

    setSaving(true)
    const today = new Date().toISOString().split('T')[0]

    const payloadCargo = {
      colaborador_id: formData.id!,
      data_ingresso: today,
      descritivo_funcao_id: mudarCargoData.cargo_id,
      status: 'Ativo',
      necessita_experiencia: mudarCargoData.necessita_experiencia,
      atualiza_data_ciclo_recorrente: mudarCargoData.atualiza_data_ciclo_recorrente,
      ciclos_experiencia_ids: mudarCargoData.necessita_experiencia
        ? mudarCargoData.ciclos_experiencia_ids
        : [],
    }

    const resCargo = await supabase.functions.invoke('manage-history', {
      body: { table: 'historico_cargos', record: payloadCargo },
    })

    if (resCargo.error || resCargo.data?.error) {
      toast({
        title: 'Erro',
        description: resCargo.error?.message || resCargo.data?.error || 'Falha ao mudar cargo.',
        variant: 'destructive',
      })
      setSaving(false)
      return
    }

    if (payloadCargo.necessita_experiencia) {
      await supabase.functions.invoke('create-experience-evaluations', {
        body: { table: 'historico_cargos', record: resCargo.data?.data || payloadCargo },
      })
    }
    await supabase.functions.invoke('create-recurrent-evaluations', {
      body: { table: 'historico_cargos', record: resCargo.data?.data || payloadCargo },
    })

    toast({ title: 'Sucesso', description: 'Cargo alterado com sucesso.' })
    setIsMudarCargoOpen(false)
    loadAllHistories(formData.id!)
    fetchData()
    setSaving(false)
  }

  const latestFormCargo =
    cargoHistories.find((c) => c.status === 'Ativo') ||
    (cargoHistories.length > 0 ? cargoHistories[0] : null)
  const latestFormSetor =
    setorHistories.find((s) => s.status === 'Ativo') ||
    (setorHistories.length > 0 ? setorHistories[0] : null)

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
            <SelectTrigger className="w-full sm:w-[220px] focus:ring-[#ea5543]">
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
        <Button
          onClick={() => openDialog()}
          className="bg-[#ea5543] hover:bg-[#ee725f] text-white w-full lg:w-auto transition-transform active:scale-[0.98]"
        >
          <Plus className="mr-2 h-4 w-4" /> Novo Colaborador
        </Button>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        {loading ? (
          <div className="min-h-[400px] flex flex-col items-center justify-center text-muted-foreground gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-[#ea5543]" />
            <span>Carregando colaboradores...</span>
          </div>
        ) : colaboradores.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 animate-fade-in">
            <div className="w-16 h-16 bg-[#f9c3ad]/20 text-[#ea5543] rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              Nenhum colaborador cadastrado
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Você ainda não possui colaboradores no sistema. Comece adicionando o primeiro
              colaborador para gerenciar contratos, cargos e avaliações.
            </p>
            <Button
              onClick={() => openDialog()}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98]"
            >
              <Plus className="mr-2 h-4 w-4" /> Adicionar Colaborador
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto min-h-[400px]">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-[#6b7280]">Nome</TableHead>
                  <TableHead className="text-[#6b7280]">CPF</TableHead>
                  <TableHead className="text-[#6b7280]">E-mail</TableHead>
                  <TableHead className="text-[#6b7280]">Telefone</TableHead>
                  <TableHead className="text-[#6b7280]">Cargo Atual</TableHead>
                  <TableHead className="text-[#6b7280]">Setor Atual</TableHead>
                  <TableHead className="text-[#6b7280]">É Gestor?</TableHead>
                  <TableHead
                    className="text-[#6b7280] cursor-pointer hover:text-foreground select-none"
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
                  <TableHead className="text-right text-[#6b7280]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedAndFiltered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-[#6b7280]">
                      Nenhum colaborador encontrado com os filtros atuais.
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedAndFiltered.map((emp) => (
                    <TableRow key={emp.id} className="group hover:bg-muted/50 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border border-muted">
                            <AvatarImage
                              src={`https://img.usecurling.com/ppl/thumbnail?seed=${getAvatarSeed(emp.id, emp.nome)}`}
                              alt={emp.nome}
                            />
                            <AvatarFallback>
                              {emp.nome.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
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
                        {emp.latestCargo?.descritivos_funcao?.nome ? (
                          <Badge
                            variant="outline"
                            className="font-normal text-[#ea5543] border-[#f9c3ad]/50 bg-[#f9c3ad]/10"
                          >
                            {emp.latestCargo.descritivos_funcao.nome}
                          </Badge>
                        ) : (
                          <span className="text-[#6b7280] text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-medium text-foreground">
                          {emp.latestSetor?.setores?.nome || '-'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {emp.eh_gestor ? (
                          <div className="flex items-center text-[#ea5543] gap-1.5 text-sm font-medium">
                            <ShieldCheck className="w-4 h-4" /> Sim
                          </div>
                        ) : (
                          <div className="flex items-center text-[#6b7280] gap-1.5 text-sm">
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
                                  ? 'text-[#ea5543]'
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
                            Sem avaliação agendada
                          </span>
                        )}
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
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={(open) => !saving && setIsDialogOpen(open)}>
        <DialogContent className="sm:max-w-[750px] w-[95vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden border-[#ea5543]/20 shadow-lg">
          <DialogHeader className="p-6 pb-4 border-b border-[#f9c3ad]/30 bg-background shrink-0">
            <DialogTitle className="text-xl flex items-center gap-2 text-foreground">
              <div className="w-1.5 h-6 bg-[#ea5543] rounded-sm" />
              {formData.id ? 'Ficha do Colaborador' : 'Novo Colaborador'}
            </DialogTitle>
          </DialogHeader>

          {!formData.id ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6 bg-background custom-scrollbar">
                <div className="max-w-2xl mx-auto border border-border rounded-xl shadow-sm bg-card p-6 relative">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex space-x-2 w-full">
                      {[1, 2, 3, 4, 5].map((step) => (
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
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="wiz_nome" className="text-[14px]">
                            Nome Completo <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="wiz_nome"
                            aria-label="Nome Completo"
                            className={cn(
                              'text-[16px]',
                              wizardErrors.nome &&
                                'border-destructive focus-visible:ring-destructive',
                            )}
                            value={wizardData.nome}
                            onChange={(e) => {
                              setWizardData({ ...wizardData, nome: e.target.value })
                              if (wizardErrors.nome) setWizardErrors({ ...wizardErrors, nome: '' })
                            }}
                            placeholder="Ex: Carlos Eduardo"
                          />
                          <ErrorMsg message={wizardErrors.nome} />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="wiz_cpf" className="text-[14px]">
                            CPF <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="wiz_cpf"
                            aria-label="CPF"
                            className={cn(
                              'text-[16px]',
                              wizardErrors.cpf &&
                                'border-destructive focus-visible:ring-destructive',
                            )}
                            value={wizardData.cpf}
                            onChange={(e) => {
                              setWizardData({ ...wizardData, cpf: applyCPFMask(e.target.value) })
                              if (wizardErrors.cpf) setWizardErrors({ ...wizardErrors, cpf: '' })
                            }}
                            placeholder="000.000.000-00"
                            maxLength={14}
                          />
                          <ErrorMsg message={wizardErrors.cpf} />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="wiz_telefone" className="text-[14px]">
                            Telefone <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="wiz_telefone"
                            aria-label="Telefone"
                            className={cn(
                              'text-[16px]',
                              wizardErrors.telefone &&
                                'border-destructive focus-visible:ring-destructive',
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
                            placeholder="(00) 00000-0000"
                            maxLength={15}
                          />
                          <ErrorMsg message={wizardErrors.telefone} />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="wiz_email" className="text-[14px]">
                            E-mail <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="wiz_email"
                            type="email"
                            aria-label="E-mail"
                            className={cn(
                              'text-[16px]',
                              wizardErrors.email &&
                                'border-destructive focus-visible:ring-destructive',
                            )}
                            value={wizardData.email}
                            onChange={(e) => {
                              setWizardData({ ...wizardData, email: e.target.value })
                              if (wizardErrors.email)
                                setWizardErrors({ ...wizardErrors, email: '' })
                            }}
                            placeholder="nome@empresa.com"
                          />
                          <ErrorMsg message={wizardErrors.email} />
                        </div>

                        <div className="flex items-center space-x-3 pt-4 md:col-span-2 border-t border-border mt-2">
                          <Switch
                            id="wiz_eh_gestor"
                            aria-label="É Gestor?"
                            checked={wizardData.eh_gestor}
                            onCheckedChange={(checked) =>
                              setWizardData({ ...wizardData, eh_gestor: checked, cargo_id: '' })
                            }
                            className="data-[state=checked]:bg-primary"
                          />
                          <Label
                            htmlFor="wiz_eh_gestor"
                            className="cursor-pointer font-medium text-foreground text-[14px]"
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
                          <Label htmlFor="wiz_data_inicio" className="text-[14px]">
                            Data de Início <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="wiz_data_inicio"
                            type="date"
                            aria-label="Data de Início"
                            className={cn(
                              'text-[16px]',
                              wizardErrors.data_contratacao &&
                                'border-destructive focus-visible:ring-destructive',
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
                          <Label htmlFor="wiz_data_fim" className="text-[14px]">
                            Data de Fim
                          </Label>
                          <Input
                            id="wiz_data_fim"
                            type="date"
                            aria-label="Data de Fim"
                            className="text-[16px]"
                            value={wizardData.data_desligamento}
                            onChange={(e) =>
                              setWizardData({ ...wizardData, data_desligamento: e.target.value })
                            }
                            disabled={wizardData.status_contrato !== 'Inativo'}
                          />
                          <p className="text-xs text-muted-foreground">
                            Desabilitado até que o status seja Inativo.
                          </p>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="wiz_status" className="text-[14px]">
                            Status <span className="text-destructive">*</span>
                          </Label>
                          <Select
                            value={wizardData.status_contrato}
                            onValueChange={(v) =>
                              setWizardData({
                                ...wizardData,
                                status_contrato: v,
                                data_desligamento:
                                  v === 'Ativo' ? '' : wizardData.data_desligamento,
                              })
                            }
                          >
                            <SelectTrigger
                              id="wiz_status"
                              aria-label="Status do Contrato"
                              className="text-[16px]"
                            >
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
                          Selecione o setor de alocação inicial.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="wiz_setor" className="text-[14px]">
                          Selecionar Setor <span className="text-destructive">*</span>
                        </Label>
                        {loading ? (
                          <Skeleton className="h-10 w-full rounded-md" />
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
                                'text-[16px]',
                                wizardErrors.setor_id &&
                                  'border-destructive focus:ring-destructive',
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
                    </div>
                  )}

                  {wizardStep === 4 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                      <div className="border-b border-border pb-4 mb-4">
                        <h3 className="text-lg font-semibold text-foreground">Etapa 4: Cargo</h3>
                        <p className="text-sm text-muted-foreground">
                          Selecione o cargo inicial (filtrado pela opção "É Gestor").
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="wiz_cargo" className="text-[14px]">
                          Selecionar Cargo <span className="text-destructive">*</span>
                        </Label>
                        {loading ? (
                          <Skeleton className="h-10 w-full rounded-md" />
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
                                'text-[16px]',
                                wizardErrors.cargo_id &&
                                  'border-destructive focus:ring-destructive',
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
                    </div>
                  )}

                  {wizardStep === 5 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                      <div className="border-b border-border pb-4 mb-4">
                        <h3 className="text-lg font-semibold text-foreground">Etapa 5: Ciclos</h3>
                        <p className="text-sm text-muted-foreground">
                          Defina os ciclos de experiência para o colaborador.
                        </p>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <Switch
                            id="wiz_nec_exp"
                            aria-label="Necessidade de Experiência"
                            checked={wizardData.necessita_experiencia}
                            onCheckedChange={(checked) => {
                              setWizardData({
                                ...wizardData,
                                necessita_experiencia: checked,
                                ciclos_experiencia_ids: checked
                                  ? wizardData.ciclos_experiencia_ids
                                  : [],
                              })
                              if (!checked && wizardErrors.ciclos)
                                setWizardErrors({ ...wizardErrors, ciclos: '' })
                            }}
                            className="data-[state=checked]:bg-primary"
                          />
                          <Label
                            htmlFor="wiz_nec_exp"
                            className="cursor-pointer font-medium text-foreground text-[14px]"
                          >
                            Necessidade de Experiência
                          </Label>
                        </div>

                        <div
                          className={cn(
                            'space-y-2 transition-opacity duration-200',
                            !wizardData.necessita_experiencia &&
                              'opacity-50 pointer-events-none grayscale',
                          )}
                        >
                          <Label className="text-[14px]">
                            Ciclos <span className="text-destructive">*</span>
                          </Label>
                          {loading ? (
                            <Skeleton className="h-10 w-full rounded-md" />
                          ) : (
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                asChild
                                disabled={!wizardData.necessita_experiencia}
                              >
                                <Button
                                  variant="outline"
                                  aria-label="Selecionar Ciclos"
                                  className={cn(
                                    'w-full justify-between font-normal text-[16px]',
                                    wizardErrors.ciclos && 'border-destructive',
                                  )}
                                >
                                  Selecionar Ciclos <ChevronDown className="h-4 w-4 opacity-50" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="w-[375px] max-h-60 overflow-y-auto p-2">
                                {ciclosExperiencia.map((ciclo) => {
                                  const isSelected = wizardData.ciclos_experiencia_ids.includes(
                                    ciclo.id,
                                  )
                                  return (
                                    <DropdownMenuCheckboxItem
                                      key={ciclo.id}
                                      checked={isSelected}
                                      onCheckedChange={(checked) => {
                                        const current = wizardData.ciclos_experiencia_ids
                                        setWizardData({
                                          ...wizardData,
                                          ciclos_experiencia_ids: checked
                                            ? [...current, ciclo.id]
                                            : current.filter((id) => id !== ciclo.id),
                                        })
                                        if (wizardErrors.ciclos)
                                          setWizardErrors({ ...wizardErrors, ciclos: '' })
                                      }}
                                    >
                                      {ciclo.nome}
                                    </DropdownMenuCheckboxItem>
                                  )
                                })}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                          <ErrorMsg message={wizardErrors.ciclos} />

                          {wizardData.ciclos_experiencia_ids.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {wizardData.ciclos_experiencia_ids.map((id) => {
                                const c = ciclosExperiencia.find((x) => x.id === id)
                                return c ? (
                                  <Badge
                                    key={id}
                                    className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 font-medium px-2 py-1 text-sm"
                                  >
                                    {c.nome}
                                  </Badge>
                                ) : null
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter className="p-6 pt-4 border-t border-border bg-muted/10 shrink-0 flex justify-between items-center">
                <div>
                  <Button
                    variant="outline"
                    onClick={() =>
                      wizardStep > 1 ? setWizardStep((s) => s - 1) : setIsDialogOpen(false)
                    }
                    disabled={saving}
                    className="text-secondary-foreground border-border hover:bg-secondary/50 disabled:opacity-50 disabled:bg-muted"
                  >
                    {wizardStep > 1 ? 'Voltar' : 'Cancelar'}
                  </Button>
                </div>
                <div>
                  {wizardStep < 5 ? (
                    <Button
                      onClick={handleNextWizardStep}
                      disabled={saving}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground"
                    >
                      Próximo
                    </Button>
                  ) : (
                    <Button
                      onClick={handleSaveWizard}
                      disabled={saving}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground"
                    >
                      {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Salvar Colaborador
                    </Button>
                  )}
                </div>
              </DialogFooter>
            </div>
          ) : (
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <div className="px-6 pt-4 shrink-0 bg-background">
                <TabsList className="flex w-full flex-wrap sm:grid sm:grid-cols-4 bg-muted/40 p-1 h-auto sm:h-10">
                  <TabsTrigger
                    value="details"
                    className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                  >
                    Dados Pessoais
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
                      <Label className="text-lg font-semibold text-foreground">
                        Alocação Atual
                      </Label>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        Derivado automaticamente do histórico ativo do colaborador.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center mb-1">
                        <Label className="text-[#6b7280] m-0">Cargo Atual</Label>
                        {formData.id && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs font-medium border-[#ea5543] text-[#ea5543] hover:bg-[#ea5543] hover:text-white transition-colors"
                            onClick={handleOpenMudarCargo}
                          >
                            Mudar Cargo
                          </Button>
                        )}
                      </div>
                      <Input
                        readOnly
                        disabled
                        value={
                          latestFormCargo?.descritivos_funcao?.nome ||
                          'Nenhum cargo registrado ou ativo'
                        }
                        className="bg-muted text-muted-foreground cursor-not-allowed border-dashed"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center mb-1">
                        <Label className="text-[#6b7280] m-0">Setor Atual</Label>
                        {formData.id && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs font-medium border-[#ea5543] text-[#ea5543] hover:bg-[#ea5543] hover:text-white transition-colors"
                            onClick={handleOpenMudarSetor}
                          >
                            Mudar Setor
                          </Button>
                        )}
                      </div>
                      <Input
                        readOnly
                        disabled
                        value={latestFormSetor?.setores?.nome || 'Nenhum setor registrado ou ativo'}
                        className="bg-muted text-muted-foreground cursor-not-allowed border-dashed"
                      />
                    </div>

                    <div className="flex items-center space-x-3 pt-2 md:col-span-2">
                      <Switch
                        id="eh_gestor"
                        checked={formData.eh_gestor}
                        onCheckedChange={async (checked) => {
                          if (checked && latestFormCargo) {
                            const selectedCargo = cargos.find(
                              (c) => c.id === latestFormCargo.descritivo_funcao_id,
                            )
                            if (selectedCargo && !selectedCargo.eh_cargo_gestao) {
                              toast({
                                title: 'Atenção',
                                description:
                                  'O cargo atual do colaborador não é de gestão. Altere o histórico de cargos primeiro.',
                                className:
                                  'bg-[#ea5543] text-white border-[#ee725f] shadow-[0_4px_12px_rgba(249,195,173,0.3)]',
                              })
                              return
                            }
                          }

                          if (!checked && latestFormCargo) {
                            const selectedCargo = cargos.find(
                              (c) => c.id === latestFormCargo.descritivo_funcao_id,
                            )
                            if (selectedCargo && selectedCargo.eh_cargo_gestao) {
                              toast({
                                title: 'Atenção',
                                description:
                                  'O cargo atual do colaborador é de gestão. Altere o histórico de cargos primeiro.',
                                className:
                                  'bg-[#ea5543] text-white border-[#ee725f] shadow-[0_4px_12px_rgba(249,195,173,0.3)]',
                              })
                              return
                            }
                          }

                          if (checked && latestFormSetor) {
                            const hasGestor = await checkSectorHasActiveGestor(
                              latestFormSetor.setor_id,
                              formData.id,
                            )
                            if (hasGestor) {
                              toast({
                                title: 'Validação',
                                description:
                                  'Este setor já possui um gestor responsável. Um setor pode ter apenas um gestor.',
                                className:
                                  'bg-[#ea5543] text-white border-[#ee725f] shadow-[0_4px_12px_rgba(249,195,173,0.3)]',
                              })
                              return
                            }
                          }

                          setFormData({ ...formData, eh_gestor: checked })
                        }}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                      <Label htmlFor="eh_gestor" className="text-sm font-medium cursor-pointer">
                        É Gestor?
                      </Label>
                    </div>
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
                        <Button
                          size="sm"
                          onClick={() => {
                            setContractFormData({
                              data_contratacao: '',
                              data_desligamento: '',
                              status: 'Ativo',
                            })
                            setIsContractDialogOpen(true)
                          }}
                          className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
                        >
                          <Plus className="w-4 h-4 mr-1.5" /> Adicionar Contrato
                        </Button>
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
                                const isAtivo = contract.status === 'Ativo'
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
                            setCargoHistFormData({
                              data_ingresso: '',
                              descritivo_funcao_id: '',
                              status: 'Ativo',
                              necessita_experiencia: false,
                              atualiza_data_ciclo_recorrente: false,
                              ciclos_experiencia_ids: [],
                            })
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
                              <TableHead className="font-medium w-[100px]">Nec. Exp.</TableHead>
                              <TableHead className="font-medium w-[120px]">Status</TableHead>
                              <TableHead className="font-medium text-right w-[100px]">
                                Ações
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {loadingCargoHist ? (
                              <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                  <Loader2 className="w-5 h-5 mx-auto animate-spin text-[#ea5543]" />
                                </TableCell>
                              </TableRow>
                            ) : cargoHistories.length === 0 ? (
                              <TableRow>
                                <TableCell
                                  colSpan={5}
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
                                  <TableCell>
                                    {hist.necessita_experiencia ? (
                                      <Badge
                                        variant="outline"
                                        className="text-[#ea5543] border-[#f9c3ad]/50 bg-[#f9c3ad]/10"
                                      >
                                        Sim
                                      </Badge>
                                    ) : (
                                      <span className="text-muted-foreground text-sm">Não</span>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    {hist.status === 'Ativo' ? (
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
                                          setCargoHistFormData({
                                            ...hist,
                                            necessita_experiencia:
                                              hist.necessita_experiencia || false,
                                            atualiza_data_ciclo_recorrente:
                                              hist.atualiza_data_ciclo_recorrente || false,
                                            ciclos_experiencia_ids:
                                              hist.ciclos_experiencia_ids || [],
                                          })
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
                            setSetorHistFormData({
                              data_ingresso: '',
                              setor_id: '',
                              status: 'Ativo',
                              necessita_experiencia: false,
                              atualiza_data_ciclo_recorrente: false,
                              ciclos_experiencia_ids: [],
                            })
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
                              <TableHead className="font-medium w-[100px]">Nec. Exp.</TableHead>
                              <TableHead className="font-medium w-[120px]">Status</TableHead>
                              <TableHead className="font-medium text-right w-[100px]">
                                Ações
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {loadingSetorHist ? (
                              <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                  <Loader2 className="w-5 h-5 mx-auto animate-spin text-[#ea5543]" />
                                </TableCell>
                              </TableRow>
                            ) : setorHistories.length === 0 ? (
                              <TableRow>
                                <TableCell
                                  colSpan={5}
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
                                  <TableCell>
                                    {hist.necessita_experiencia ? (
                                      <Badge
                                        variant="outline"
                                        className="text-[#ea5543] border-[#f9c3ad]/50 bg-[#f9c3ad]/10"
                                      >
                                        Sim
                                      </Badge>
                                    ) : (
                                      <span className="text-muted-foreground text-sm">Não</span>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    {hist.status === 'Ativo' ? (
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
                                          setSetorHistFormData({
                                            ...hist,
                                            necessita_experiencia:
                                              hist.necessita_experiencia || false,
                                            atualiza_data_ciclo_recorrente:
                                              hist.atualiza_data_ciclo_recorrente || false,
                                            ciclos_experiencia_ids:
                                              hist.ciclos_experiencia_ids || [],
                                          })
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

              {activeTab === 'details' && (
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

              {activeTab !== 'details' && (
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
          )}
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
                Deixe em branco se o contrato não possui data de término definida.
              </p>
            </div>
            <div className="flex items-center space-x-3 pt-2 border-t mt-2">
              <Switch
                id="status_contrato"
                checked={contractFormData.status === 'Ativo'}
                onCheckedChange={(c) =>
                  setContractFormData({ ...contractFormData, status: c ? 'Ativo' : 'Inativo' })
                }
                className="data-[state=checked]:bg-[#ea5543]"
              />
              <Label htmlFor="status_contrato" className="cursor-pointer font-medium">
                Contrato Ativo
              </Label>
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
                  {cargos
                    .filter((c) => c.eh_cargo_gestao === formData.eh_gestor)
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                  {cargos.filter((c) => c.eh_cargo_gestao === formData.eh_gestor).length === 0 && (
                    <div className="py-2 px-2 text-sm text-muted-foreground text-center">
                      Nenhum cargo disponível.
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-4 py-4 border-t mt-2">
              <div className="flex items-center space-x-3">
                <Switch
                  id="status_cargo"
                  checked={cargoHistFormData.status === 'Ativo'}
                  onCheckedChange={(c) =>
                    setCargoHistFormData({ ...cargoHistFormData, status: c ? 'Ativo' : 'Inativo' })
                  }
                  className="data-[state=checked]:bg-[#ea5543]"
                />
                <Label htmlFor="status_cargo" className="cursor-pointer font-medium">
                  Registro Ativo
                </Label>
              </div>
              <div className="flex flex-col items-start gap-4">
                <div className="flex items-start space-x-3">
                  <Switch
                    id="atualiza_ciclo_cargo"
                    checked={!!cargoHistFormData.atualiza_data_ciclo_recorrente}
                    onCheckedChange={(c) =>
                      setCargoHistFormData({
                        ...cargoHistFormData,
                        atualiza_data_ciclo_recorrente: c,
                      })
                    }
                    className="data-[state=checked]:bg-[#ea5543] mt-0.5"
                  />
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="atualiza_ciclo_cargo" className="cursor-pointer font-medium">
                      Atualiza Data de Ciclo Recorrente
                    </Label>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Quando ativado, usa a data de ingresso neste cargo. Quando desativado, usa a
                      data de contratação.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Switch
                    id="nec_exp_cargo"
                    checked={!!cargoHistFormData.necessita_experiencia}
                    onCheckedChange={(c) =>
                      setCargoHistFormData({
                        ...cargoHistFormData,
                        necessita_experiencia: c,
                        ciclos_experiencia_ids: c ? cargoHistFormData.ciclos_experiencia_ids : [],
                      })
                    }
                    className="data-[state=checked]:bg-[#ea5543] mt-0.5"
                  />
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="nec_exp_cargo" className="cursor-pointer font-medium">
                      Necessita Experiência
                    </Label>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Quando ativado, permite selecionar os ciclos de experiência para o
                      colaborador.
                    </p>
                  </div>
                </div>

                {cargoHistFormData.necessita_experiencia && (
                  <div className="w-full space-y-2 pl-1 animate-in fade-in slide-in-from-top-2 duration-200">
                    <Label>
                      Ciclos de Experiência <span className="text-[#ea5543]">*</span>
                    </Label>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-between font-normal text-muted-foreground focus:ring-[#ea5543]"
                        >
                          Selecionar Ciclos
                          <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-[375px] p-2 max-h-60 overflow-y-auto">
                        <DropdownMenuLabel>Ciclos Disponíveis</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {ciclosExperiencia.map((ciclo) => {
                          const isSelected = cargoHistFormData.ciclos_experiencia_ids?.includes(
                            ciclo.id,
                          )
                          return (
                            <DropdownMenuCheckboxItem
                              key={ciclo.id}
                              checked={isSelected}
                              onCheckedChange={(checked) => {
                                const current = cargoHistFormData.ciclos_experiencia_ids || []
                                const next = checked
                                  ? [...current, ciclo.id]
                                  : current.filter((id) => id !== ciclo.id)
                                setCargoHistFormData({
                                  ...cargoHistFormData,
                                  ciclos_experiencia_ids: next,
                                })
                              }}
                            >
                              {ciclo.nome}
                            </DropdownMenuCheckboxItem>
                          )
                        })}
                        {ciclosExperiencia.length === 0 && (
                          <div className="py-2 px-2 text-sm text-muted-foreground text-center">
                            Nenhum ciclo disponível.
                          </div>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>

                    {cargoHistFormData.ciclos_experiencia_ids &&
                      cargoHistFormData.ciclos_experiencia_ids.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {cargoHistFormData.ciclos_experiencia_ids.map((id) => {
                            const c = ciclosExperiencia.find((x) => x.id === id)
                            return c ? (
                              <Badge
                                key={id}
                                variant="secondary"
                                className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none font-medium"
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

            <div className="flex flex-col gap-4 py-4 border-t mt-2">
              <div className="flex items-center space-x-3">
                <Switch
                  id="status_setor"
                  checked={setorHistFormData.status === 'Ativo'}
                  onCheckedChange={(c) =>
                    setSetorHistFormData({ ...setorHistFormData, status: c ? 'Ativo' : 'Inativo' })
                  }
                  className="data-[state=checked]:bg-[#ea5543]"
                />
                <Label htmlFor="status_setor" className="cursor-pointer font-medium">
                  Registro Ativo
                </Label>
              </div>
              <div className="flex flex-col items-start gap-4">
                <div className="flex items-start space-x-3">
                  <Switch
                    id="atualiza_ciclo_setor"
                    checked={!!setorHistFormData.atualiza_data_ciclo_recorrente}
                    onCheckedChange={(c) =>
                      setSetorHistFormData({
                        ...setorHistFormData,
                        atualiza_data_ciclo_recorrente: c,
                      })
                    }
                    className="data-[state=checked]:bg-[#ea5543] mt-0.5"
                  />
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="atualiza_ciclo_setor" className="cursor-pointer font-medium">
                      Atualiza Data de Ciclo Recorrente
                    </Label>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Quando ativado, usa a data de ingresso neste setor. Quando desativado, usa a
                      data de contratação.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Switch
                    id="nec_exp_setor"
                    checked={!!setorHistFormData.necessita_experiencia}
                    onCheckedChange={(c) =>
                      setSetorHistFormData({
                        ...setorHistFormData,
                        necessita_experiencia: c,
                        ciclos_experiencia_ids: c ? setorHistFormData.ciclos_experiencia_ids : [],
                      })
                    }
                    className="data-[state=checked]:bg-[#ea5543] mt-0.5"
                  />
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="nec_exp_setor" className="cursor-pointer font-medium">
                      Necessita Experiência
                    </Label>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Quando ativado, permite selecionar os ciclos de experiência para o
                      colaborador.
                    </p>
                  </div>
                </div>

                {setorHistFormData.necessita_experiencia && (
                  <div className="w-full space-y-2 pl-1 animate-in fade-in slide-in-from-top-2 duration-200">
                    <Label>
                      Ciclos de Experiência <span className="text-[#ea5543]">*</span>
                    </Label>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-between font-normal text-muted-foreground focus:ring-[#ea5543]"
                        >
                          Selecionar Ciclos
                          <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-[375px] p-2 max-h-60 overflow-y-auto">
                        <DropdownMenuLabel>Ciclos Disponíveis</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {ciclosExperiencia.map((ciclo) => {
                          const isSelected = setorHistFormData.ciclos_experiencia_ids?.includes(
                            ciclo.id,
                          )
                          return (
                            <DropdownMenuCheckboxItem
                              key={ciclo.id}
                              checked={isSelected}
                              onCheckedChange={(checked) => {
                                const current = setorHistFormData.ciclos_experiencia_ids || []
                                const next = checked
                                  ? [...current, ciclo.id]
                                  : current.filter((id) => id !== ciclo.id)
                                setSetorHistFormData({
                                  ...setorHistFormData,
                                  ciclos_experiencia_ids: next,
                                })
                              }}
                            >
                              {ciclo.nome}
                            </DropdownMenuCheckboxItem>
                          )
                        })}
                        {ciclosExperiencia.length === 0 && (
                          <div className="py-2 px-2 text-sm text-muted-foreground text-center">
                            Nenhum ciclo disponível.
                          </div>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>

                    {setorHistFormData.ciclos_experiencia_ids &&
                      setorHistFormData.ciclos_experiencia_ids.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {setorHistFormData.ciclos_experiencia_ids.map((id) => {
                            const c = ciclosExperiencia.find((x) => x.id === id)
                            return c ? (
                              <Badge
                                key={id}
                                variant="secondary"
                                className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none font-medium"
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
