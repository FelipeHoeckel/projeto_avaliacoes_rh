import { useState } from 'react'
import { format } from 'date-fns'
import {
  Plus,
  Search,
  MoreVertical,
  Edit2,
  Trash2,
  ShieldCheck,
  User,
  Calendar as CalendarIcon,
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
import { Switch } from '@/components/ui/switch'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

import { initialSectors } from './SetoresTab'
import { initialDescritivos } from './DescritivosTab'

export type Contract = {
  id: string
  hireDate: Date
  terminationDate: Date | null
}

export type RoleHistoryRecord = {
  id: string
  date: Date
  roleId: string
}

export type DeptHistoryRecord = {
  id: string
  date: Date
  departmentId: string
}

const formatCPF = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1')
}

const formatPhone = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1')
}

const getEmployeeStatus = (contracts: Contract[]) => {
  return contracts.some((c) => !c.terminationDate) ? 'Ativo' : 'Inativo'
}

const getAdmissionDate = (contracts: Contract[]) => {
  if (contracts.length === 0) return null
  const sorted = [...contracts].sort((a, b) => a.hireDate.getTime() - b.hireDate.getTime())
  return sorted[0].hireDate
}

const initialEmployees = [
  {
    id: 'emp-1',
    name: 'Carlos Eduardo',
    email: 'carlos.eduardo@empresa.com',
    cpf: '111.222.333-44',
    phone: '(11) 99999-9999',
    roleId: 'desc-1',
    departmentId: 'sec-1',
    isManager: false,
    avatarSeed: '1',
    contracts: [
      {
        id: 'c-1',
        hireDate: new Date('2018-02-01'),
        terminationDate: new Date('2020-12-15'),
      },
      {
        id: 'c-2',
        hireDate: new Date('2022-03-15'),
        terminationDate: null,
      },
    ],
    roleHistory: [
      { id: 'rh-1', date: new Date('2018-02-01'), roleId: 'desc-5' },
      { id: 'rh-2', date: new Date('2022-03-15'), roleId: 'desc-1' },
    ],
    departmentHistory: [
      { id: 'dh-1', date: new Date('2018-02-01'), departmentId: 'sec-4' },
      { id: 'dh-2', date: new Date('2022-03-15'), departmentId: 'sec-1' },
    ],
  },
  {
    id: 'emp-2',
    name: 'Mariana Costa',
    email: 'mariana.costa@empresa.com',
    cpf: '222.333.444-55',
    phone: '(11) 98888-8888',
    roleId: 'desc-2',
    departmentId: 'sec-2',
    isManager: false,
    avatarSeed: '20',
    contracts: [
      {
        id: 'c-3',
        hireDate: new Date('2023-06-01'),
        terminationDate: new Date('2024-01-10'),
      },
    ],
    roleHistory: [{ id: 'rh-3', date: new Date('2023-06-01'), roleId: 'desc-2' }],
    departmentHistory: [{ id: 'dh-3', date: new Date('2023-06-01'), departmentId: 'sec-2' }],
  },
  {
    id: 'emp-3',
    name: 'Roberto Almeida',
    email: 'roberto.almeida@empresa.com',
    cpf: '333.444.555-66',
    phone: '(11) 97777-7777',
    roleId: 'desc-4',
    departmentId: 'sec-1',
    isManager: true,
    avatarSeed: '3',
    contracts: [
      {
        id: 'c-4',
        hireDate: new Date('2020-01-10'),
        terminationDate: null,
      },
    ],
    roleHistory: [{ id: 'rh-4', date: new Date('2020-01-10'), roleId: 'desc-4' }],
    departmentHistory: [{ id: 'dh-4', date: new Date('2020-01-10'), departmentId: 'sec-1' }],
  },
  {
    id: 'emp-4',
    name: 'Fernanda Lima',
    email: 'fernanda.lima@empresa.com',
    cpf: '444.555.666-77',
    phone: '(11) 96666-6666',
    roleId: 'desc-5',
    departmentId: 'sec-4',
    isManager: false,
    avatarSeed: '22',
    contracts: [
      {
        id: 'c-5',
        hireDate: new Date('2023-11-20'),
        terminationDate: null,
      },
    ],
    roleHistory: [{ id: 'rh-5', date: new Date('2023-11-20'), roleId: 'desc-5' }],
    departmentHistory: [{ id: 'dh-5', date: new Date('2023-11-20'), departmentId: 'sec-4' }],
  },
  {
    id: 'emp-5',
    name: 'Ana Souza',
    email: 'ana.souza@empresa.com',
    cpf: '555.666.777-88',
    phone: '(11) 95555-5555',
    roleId: 'desc-3',
    departmentId: 'sec-2',
    isManager: true,
    avatarSeed: '23',
    contracts: [
      {
        id: 'c-6',
        hireDate: new Date('2019-05-15'),
        terminationDate: null,
      },
    ],
    roleHistory: [
      { id: 'rh-6', date: new Date('2019-05-15'), roleId: 'desc-2' },
      { id: 'rh-7', date: new Date('2021-08-01'), roleId: 'desc-3' },
    ],
    departmentHistory: [{ id: 'dh-6', date: new Date('2019-05-15'), departmentId: 'sec-2' }],
  },
]

const emptyForm = {
  name: '',
  email: '',
  cpf: '',
  phone: '',
  departmentId: '',
  roleId: '',
  isManager: false,
  avatarSeed: '0',
  contracts: [] as Contract[],
  roleHistory: [] as RoleHistoryRecord[],
  departmentHistory: [] as DeptHistoryRecord[],
}

export default function ColaboradoresTab() {
  const [employees, setEmployees] = useState(initialEmployees)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterSetor, setFilterSetor] = useState('Todos')
  const [filterCargo, setFilterCargo] = useState('Todos')

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState(emptyForm)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [employeeToDelete, setEmployeeToDelete] = useState<string | null>(null)

  const [isContractDialogOpen, setIsContractDialogOpen] = useState(false)
  const [contractFormData, setContractFormData] = useState<Contract>({
    id: '',
    hireDate: new Date(),
    terminationDate: null,
  })
  const [contractToDelete, setContractToDelete] = useState<string | null>(null)

  // Role History Modals State
  const [isRoleHistoryOpen, setIsRoleHistoryOpen] = useState(false)
  const [roleHistoryForm, setRoleHistoryForm] = useState<RoleHistoryRecord>({
    id: '',
    date: new Date(),
    roleId: '',
  })
  const [roleHistoryToDelete, setRoleHistoryToDelete] = useState<string | null>(null)

  // Dept History Modals State
  const [isDeptHistoryOpen, setIsDeptHistoryOpen] = useState(false)
  const [deptHistoryForm, setDeptHistoryForm] = useState<DeptHistoryRecord>({
    id: '',
    date: new Date(),
    departmentId: '',
  })
  const [deptHistoryToDelete, setDeptHistoryToDelete] = useState<string | null>(null)

  const activeSectors = initialSectors.filter((s) => s.status === 'Ativo')
  const activeRoles = initialDescritivos.filter((d) => d.status === 'Ativo')

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSetor = filterSetor === 'Todos' || emp.departmentId === filterSetor
    const matchesCargo = filterCargo === 'Todos' || emp.roleId === filterCargo
    return matchesSearch && matchesSetor && matchesCargo
  })

  const hasActiveContract = formData.contracts.some((c) => !c.terminationDate)

  const openDialog = (employee?: (typeof initialEmployees)[0] & { id?: string }) => {
    if (employee) {
      setEditingId(employee.id!)
      setFormData({
        ...employee,
        roleHistory: employee.roleHistory || [],
        departmentHistory: employee.departmentHistory || [],
      } as any)
    } else {
      setEditingId(null)
      setFormData({
        ...emptyForm,
        avatarSeed: String(Math.floor(Math.random() * 50)),
      })
    }
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name || !formData.email || !formData.departmentId || !formData.roleId) return

    if (editingId) {
      setEmployees(employees.map((e) => (e.id === editingId ? { ...e, ...formData } : e)))
    } else {
      setEmployees([...employees, { ...formData, id: `emp-${Date.now()}` }])
    }
    setIsDialogOpen(false)
  }

  const requestDelete = (id: string) => {
    setEmployeeToDelete(id)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (employeeToDelete !== null) {
      setEmployees(employees.filter((emp) => emp.id !== employeeToDelete))
    }
    setIsDeleteDialogOpen(false)
    setEmployeeToDelete(null)
  }

  const openContractDialog = (contract?: Contract) => {
    if (contract) setContractFormData(contract)
    else setContractFormData({ id: '', hireDate: new Date(), terminationDate: null })
    setIsContractDialogOpen(true)
  }

  const handleSaveContract = () => {
    if (!contractFormData.hireDate) return
    if (contractFormData.id) {
      setFormData((prev) => ({
        ...prev,
        contracts: prev.contracts.map((c) => (c.id === contractFormData.id ? contractFormData : c)),
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        contracts: [...prev.contracts, { ...contractFormData, id: `contract-${Date.now()}` }],
      }))
    }
    setIsContractDialogOpen(false)
  }

  const confirmDeleteContract = () => {
    if (contractToDelete) {
      setFormData((prev) => ({
        ...prev,
        contracts: prev.contracts.filter((c) => c.id !== contractToDelete),
      }))
    }
    setContractToDelete(null)
  }

  // --- Role History Logic ---
  const openRoleHistoryDialog = (record?: RoleHistoryRecord) => {
    if (record) setRoleHistoryForm(record)
    else setRoleHistoryForm({ id: '', date: new Date(), roleId: '' })
    setIsRoleHistoryOpen(true)
  }

  const handleSaveRoleHistory = () => {
    if (!roleHistoryForm.date || !roleHistoryForm.roleId) return
    if (roleHistoryForm.id) {
      setFormData((prev) => ({
        ...prev,
        roleHistory: prev.roleHistory.map((r) =>
          r.id === roleHistoryForm.id ? roleHistoryForm : r,
        ),
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        roleHistory: [...prev.roleHistory, { ...roleHistoryForm, id: `rh-${Date.now()}` }],
      }))
    }
    setIsRoleHistoryOpen(false)
  }

  const confirmDeleteRoleHistory = () => {
    if (roleHistoryToDelete) {
      setFormData((prev) => ({
        ...prev,
        roleHistory: prev.roleHistory.filter((r) => r.id !== roleHistoryToDelete),
      }))
    }
    setRoleHistoryToDelete(null)
  }

  // --- Dept History Logic ---
  const openDeptHistoryDialog = (record?: DeptHistoryRecord) => {
    if (record) setDeptHistoryForm(record)
    else setDeptHistoryForm({ id: '', date: new Date(), departmentId: '' })
    setIsDeptHistoryOpen(true)
  }

  const handleSaveDeptHistory = () => {
    if (!deptHistoryForm.date || !deptHistoryForm.departmentId) return
    if (deptHistoryForm.id) {
      setFormData((prev) => ({
        ...prev,
        departmentHistory: prev.departmentHistory.map((d) =>
          d.id === deptHistoryForm.id ? deptHistoryForm : d,
        ),
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        departmentHistory: [
          ...prev.departmentHistory,
          { ...deptHistoryForm, id: `dh-${Date.now()}` },
        ],
      }))
    }
    setIsDeptHistoryOpen(false)
  }

  const confirmDeleteDeptHistory = () => {
    if (deptHistoryToDelete) {
      setFormData((prev) => ({
        ...prev,
        departmentHistory: prev.departmentHistory.filter((d) => d.id !== deptHistoryToDelete),
      }))
    }
    setDeptHistoryToDelete(null)
  }

  const sortedRoleHistory = [...formData.roleHistory].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  )
  const sortedDeptHistory = [...formData.departmentHistory].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row justify-between gap-4">
        <div className="flex flex-col sm:flex-row flex-1 gap-4">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#6b7280]" />
            <Input
              placeholder="Buscar colaborador..."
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
              {activeSectors.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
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
              {activeRoles.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.cargoName}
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
        <div className="overflow-x-auto">
          <Table className="min-w-[1000px]">
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#6b7280]">Colaborador</TableHead>
                <TableHead className="text-[#6b7280]">Setor & Cargo</TableHead>
                <TableHead className="text-[#6b7280]">Admissão</TableHead>
                <TableHead className="text-[#6b7280]">Gestor?</TableHead>
                <TableHead className="text-[#6b7280]">Status</TableHead>
                <TableHead className="text-right text-[#6b7280]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((emp) => {
                const sectorName =
                  initialSectors.find((s) => s.id === emp.departmentId)?.name ||
                  'Setor Desconhecido'
                const roleName =
                  initialDescritivos.find((d) => d.id === emp.roleId)?.cargoName ||
                  'Cargo Desconhecido'

                const derivedStatus = getEmployeeStatus(emp.contracts)
                const admissionDate = getAdmissionDate(emp.contracts)

                return (
                  <TableRow key={emp.id} className="group hover:bg-muted/50 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-muted">
                          <AvatarImage
                            src={`https://img.usecurling.com/ppl/thumbnail?seed=${emp.avatarSeed}`}
                            alt={emp.name}
                          />
                          <AvatarFallback>{emp.name.substring(0, 2)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{emp.name}</span>
                          <span className="text-xs text-[#6b7280]">{emp.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{sectorName}</span>
                        <span className="text-xs text-[#6b7280]">{roleName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[#6b7280]">
                      {admissionDate ? format(admissionDate, 'dd/MM/yyyy') : '-'}
                    </TableCell>
                    <TableCell>
                      {emp.isManager ? (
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
                      {derivedStatus === 'Ativo' ? (
                        <Badge className="bg-[#f9c3ad] text-[#ea5543] hover:bg-[#f9c3ad] border-none shadow-none">
                          Ativo
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="text-[#6b7280] border-none shadow-none"
                        >
                          {derivedStatus}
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
                            <MoreVertical className="h-4 w-4 text-[#6b7280]" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => openDialog(emp)}
                          >
                            <Edit2 className="mr-2 h-4 w-4" /> Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer text-destructive focus:text-destructive"
                            onClick={() => requestDelete(emp.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredEmployees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-[#6b7280]">
                    Nenhum colaborador encontrado com os filtros atuais.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[850px] w-[95vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden border-[#ea5543]/20 shadow-lg">
          <DialogHeader className="p-6 pb-4 border-b border-[#f9c3ad]/30 shrink-0 bg-background">
            <DialogTitle className="text-xl flex items-center gap-2">
              <div className="w-2 h-6 bg-[#ea5543] rounded-sm" />
              {editingId ? 'Editar Colaborador' : 'Novo Colaborador'}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="dados" className="flex-1 flex flex-col overflow-hidden">
            <div className="px-6 pt-4 shrink-0 bg-background">
              <TabsList className="flex flex-wrap sm:grid sm:grid-cols-3 w-full h-auto bg-muted/40 p-1 gap-1 sm:gap-0">
                <TabsTrigger
                  value="dados"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all flex-1"
                >
                  Dados Gerais
                </TabsTrigger>
                <TabsTrigger
                  value="contratos"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all flex-1"
                >
                  Contratos
                </TabsTrigger>
                <TabsTrigger
                  value="historico"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all flex-1"
                >
                  Histórico Profissional
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-background custom-scrollbar">
              <TabsContent value="dados" className="m-0 space-y-4 focus-visible:outline-none">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">Nome Completo</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ex: Carlos Eduardo"
                      className="focus-visible:ring-[#ea5543]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">E-mail</Label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="nome@empresa.com"
                      className="focus-visible:ring-[#ea5543]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">CPF</Label>
                    <Input
                      value={formData.cpf}
                      onChange={(e) => setFormData({ ...formData, cpf: formatCPF(e.target.value) })}
                      placeholder="000.000.000-00"
                      maxLength={14}
                      className="focus-visible:ring-[#ea5543]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">Telefone</Label>
                    <Input
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: formatPhone(e.target.value) })
                      }
                      placeholder="(00) 00000-0000"
                      maxLength={15}
                      className="focus-visible:ring-[#ea5543]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">Setor Atual</Label>
                    <Select
                      value={formData.departmentId}
                      onValueChange={(v) => setFormData({ ...formData, departmentId: v })}
                    >
                      <SelectTrigger className="focus:ring-[#ea5543]">
                        <SelectValue placeholder="Selecione um setor" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeSectors.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">Cargo Atual</Label>
                    <Select
                      value={formData.roleId}
                      onValueChange={(v) => setFormData({ ...formData, roleId: v })}
                    >
                      <SelectTrigger className="focus:ring-[#ea5543]">
                        <SelectValue placeholder="Selecione um cargo" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeRoles.map((r) => (
                          <SelectItem key={r.id} value={r.id}>
                            {r.cargoName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-3 pt-2">
                    <Label className="text-[#6b7280]">Posição de Liderança?</Label>
                    <div className="flex items-center space-x-3 bg-muted/30 p-3 rounded-lg border border-border/50">
                      <Switch
                        checked={formData.isManager}
                        onCheckedChange={(checked) =>
                          setFormData({ ...formData, isManager: checked })
                        }
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-foreground">
                          {formData.isManager ? 'É Gestor(a)' : 'Não é Gestor(a)'}
                        </span>
                        <span className="text-xs text-[#6b7280]">
                          Permite que este colaborador seja selecionado como gestor de outros.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="contratos"
                className="m-0 space-y-6 focus-visible:outline-none animate-fade-in"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-lg font-semibold text-foreground">
                      Histórico de Contratos
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      Gerencie as contratações e desligamentos deste colaborador.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => openContractDialog()}
                    disabled={hasActiveContract}
                    className="bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98]"
                    size="sm"
                  >
                    <Plus className="w-4 h-4 mr-1.5" /> Adicionar
                  </Button>
                </div>

                <div className="border border-[#f9c3ad]/30 rounded-md overflow-hidden bg-background mt-4">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead className="font-medium text-[#6b7280]">
                          Data Contratação
                        </TableHead>
                        <TableHead className="font-medium text-[#6b7280]">
                          Data Desligamento
                        </TableHead>
                        <TableHead className="font-medium text-[#6b7280] text-right">
                          Ações
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formData.contracts.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                            Nenhum contrato registrado.
                          </TableCell>
                        </TableRow>
                      )}
                      {formData.contracts.map((contract) => (
                        <TableRow
                          key={contract.id}
                          className="hover:bg-[#f9c3ad]/10 group transition-colors border-[#f9c3ad]/20"
                        >
                          <TableCell className="text-sm font-medium">
                            {format(contract.hireDate, 'dd/MM/yyyy')}
                          </TableCell>
                          <TableCell className="text-sm text-[#6b7280]">
                            {contract.terminationDate
                              ? format(contract.terminationDate, 'dd/MM/yyyy')
                              : '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                                onClick={() => openContractDialog(contract)}
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                onClick={() => setContractToDelete(contract.id)}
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
                value="historico"
                className="m-0 space-y-10 focus-visible:outline-none animate-fade-in"
              >
                {/* Cargos Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-lg font-semibold text-foreground">
                        Histórico de Cargos
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        Acompanhe a evolução de cargos do colaborador.
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={() => openRoleHistoryDialog()}
                      className="bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98]"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 mr-1.5" /> Adicionar
                    </Button>
                  </div>
                  <div className="border border-[#f9c3ad]/30 rounded-md overflow-hidden bg-background">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30 hover:bg-muted/30">
                          <TableHead className="font-medium text-[#6b7280]">
                            Data Ingresso
                          </TableHead>
                          <TableHead className="font-medium text-[#6b7280]">Cargo</TableHead>
                          <TableHead className="font-medium text-[#6b7280] text-right">
                            Ações
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sortedRoleHistory.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={3}
                              className="text-center text-muted-foreground py-8"
                            >
                              Nenhum histórico de cargo registrado.
                            </TableCell>
                          </TableRow>
                        )}
                        {sortedRoleHistory.map((record) => {
                          const roleName =
                            initialDescritivos.find((r) => r.id === record.roleId)?.cargoName ||
                            'Desconhecido'
                          return (
                            <TableRow
                              key={record.id}
                              className="hover:bg-[#f9c3ad]/10 group transition-colors border-[#f9c3ad]/20"
                            >
                              <TableCell className="text-sm font-medium">
                                {format(record.date, 'dd/MM/yyyy')}
                              </TableCell>
                              <TableCell className="text-sm text-[#6b7280]">{roleName}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                                    onClick={() => openRoleHistoryDialog(record)}
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                    onClick={() => setRoleHistoryToDelete(record.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                <div className="border-t border-[#f9c3ad]/30" />

                {/* Setores Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-lg font-semibold text-foreground">
                        Histórico de Setores
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        Acompanhe as movimentações de departamento.
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={() => openDeptHistoryDialog()}
                      className="bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98]"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 mr-1.5" /> Adicionar
                    </Button>
                  </div>
                  <div className="border border-[#f9c3ad]/30 rounded-md overflow-hidden bg-background">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30 hover:bg-muted/30">
                          <TableHead className="font-medium text-[#6b7280]">
                            Data Ingresso
                          </TableHead>
                          <TableHead className="font-medium text-[#6b7280]">Setor</TableHead>
                          <TableHead className="font-medium text-[#6b7280] text-right">
                            Ações
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sortedDeptHistory.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={3}
                              className="text-center text-muted-foreground py-8"
                            >
                              Nenhum histórico de setor registrado.
                            </TableCell>
                          </TableRow>
                        )}
                        {sortedDeptHistory.map((record) => {
                          const deptName =
                            initialSectors.find((s) => s.id === record.departmentId)?.name ||
                            'Desconhecido'
                          return (
                            <TableRow
                              key={record.id}
                              className="hover:bg-[#f9c3ad]/10 group transition-colors border-[#f9c3ad]/20"
                            >
                              <TableCell className="text-sm font-medium">
                                {format(record.date, 'dd/MM/yyyy')}
                              </TableCell>
                              <TableCell className="text-sm text-[#6b7280]">{deptName}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                                    onClick={() => openDeptHistoryDialog(record)}
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                    onClick={() => setDeptHistoryToDelete(record.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="p-6 pt-4 border-t border-[#f9c3ad]/30 shrink-0 bg-muted/10">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="text-[#6b7280] hover:bg-[#f9c3ad]/20 hover:text-[#ea5543] border-transparent"
            >
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ee725f] text-white">
              Salvar Colaborador
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contract Dialog */}
      <Dialog open={isContractDialogOpen} onOpenChange={setIsContractDialogOpen}>
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              {contractFormData.id ? 'Editar Contrato' : 'Novo Contrato'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Data Contratação</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={'outline'}
                    className={cn(
                      'w-full justify-start text-left font-normal focus-visible:ring-[#ea5543]',
                      !contractFormData.hireDate && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {contractFormData.hireDate ? (
                      format(contractFormData.hireDate, 'dd/MM/yyyy')
                    ) : (
                      <span>Selecione a data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={contractFormData.hireDate}
                    onSelect={(date) =>
                      setContractFormData({ ...contractFormData, hireDate: date || new Date() })
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Data Desligamento (Opcional)</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={'outline'}
                    className={cn(
                      'w-full justify-start text-left font-normal focus-visible:ring-[#ea5543]',
                      !contractFormData.terminationDate && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {contractFormData.terminationDate ? (
                      format(contractFormData.terminationDate, 'dd/MM/yyyy')
                    ) : (
                      <span>Selecione a data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={contractFormData.terminationDate || undefined}
                    onSelect={(date) =>
                      setContractFormData({ ...contractFormData, terminationDate: date || null })
                    }
                    initialFocus
                  />
                  <div className="p-3 border-t border-border">
                    <Button
                      variant="ghost"
                      className="w-full text-xs h-8 text-[#ea5543] hover:text-[#ee725f] hover:bg-[#f9c3ad]/20"
                      onClick={() =>
                        setContractFormData({ ...contractFormData, terminationDate: null })
                      }
                    >
                      Limpar Data
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsContractDialogOpen(false)}
              className="text-[#6b7280] hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSaveContract}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role History Dialog */}
      <Dialog open={isRoleHistoryOpen} onOpenChange={setIsRoleHistoryOpen}>
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              {roleHistoryForm.id ? 'Editar Cargo no Histórico' : 'Registrar Cargo no Histórico'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Data Ingresso</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={'outline'}
                    className={cn(
                      'w-full justify-start text-left font-normal focus-visible:ring-[#ea5543]',
                      !roleHistoryForm.date && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {roleHistoryForm.date ? (
                      format(roleHistoryForm.date, 'dd/MM/yyyy')
                    ) : (
                      <span>Selecione a data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={roleHistoryForm.date}
                    onSelect={(date) =>
                      setRoleHistoryForm({ ...roleHistoryForm, date: date || new Date() })
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Cargo</Label>
              <Select
                value={roleHistoryForm.roleId}
                onValueChange={(v) => setRoleHistoryForm({ ...roleHistoryForm, roleId: v })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione um cargo" />
                </SelectTrigger>
                <SelectContent>
                  {activeRoles.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.cargoName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsRoleHistoryOpen(false)}
              className="text-[#6b7280] hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSaveRoleHistory}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dept History Dialog */}
      <Dialog open={isDeptHistoryOpen} onOpenChange={setIsDeptHistoryOpen}>
        <DialogContent className="sm:max-w-[425px] border-[#ea5543]/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
              {deptHistoryForm.id ? 'Editar Setor no Histórico' : 'Registrar Setor no Histórico'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Data Ingresso</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={'outline'}
                    className={cn(
                      'w-full justify-start text-left font-normal focus-visible:ring-[#ea5543]',
                      !deptHistoryForm.date && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {deptHistoryForm.date ? (
                      format(deptHistoryForm.date, 'dd/MM/yyyy')
                    ) : (
                      <span>Selecione a data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={deptHistoryForm.date}
                    onSelect={(date) =>
                      setDeptHistoryForm({ ...deptHistoryForm, date: date || new Date() })
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label className="text-[#6b7280]">Setor</Label>
              <Select
                value={deptHistoryForm.departmentId}
                onValueChange={(v) => setDeptHistoryForm({ ...deptHistoryForm, departmentId: v })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Selecione um setor" />
                </SelectTrigger>
                <SelectContent>
                  {activeSectors.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeptHistoryOpen(false)}
              className="text-[#6b7280] hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSaveDeptHistory}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Alerts */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este colaborador do sistema? Esta ação removerá
              definitivamente os dados e não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!contractToDelete}
        onOpenChange={(open) => !open && setContractToDelete(null)}
      >
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão de Contrato</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este contrato do histórico?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteContract}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!roleHistoryToDelete}
        onOpenChange={(open) => !open && setRoleHistoryToDelete(null)}
      >
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este cargo do histórico do colaborador?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteRoleHistory}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!deptHistoryToDelete}
        onOpenChange={(open) => !open && setDeptHistoryToDelete(null)}
      >
        <AlertDialogContent className="border-[#ea5543]/20">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este setor do histórico do colaborador?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-[#ea5543] hover:bg-[#f9c3ad]/10 border-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteDeptHistory}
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
