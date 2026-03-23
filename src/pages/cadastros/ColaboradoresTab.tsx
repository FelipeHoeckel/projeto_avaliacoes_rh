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
  status: string
}

const initialEmployees = [
  {
    id: 'emp-1',
    name: 'Carlos Eduardo',
    email: 'carlos.eduardo@empresa.com',
    roleId: 'desc-1',
    departmentId: 'sec-1',
    admissionDate: new Date('2022-03-15'),
    manager: 'Roberto Almeida',
    isManager: false,
    evaluationCycle: 'Normal',
    status: 'Ativo',
    avatarSeed: '1',
    contracts: [
      {
        id: 'c-1',
        hireDate: new Date('2018-02-01'),
        terminationDate: new Date('2020-12-15'),
        status: 'Inativo',
      },
      {
        id: 'c-2',
        hireDate: new Date('2022-03-15'),
        terminationDate: null,
        status: 'Ativo',
      },
    ],
  },
  {
    id: 'emp-2',
    name: 'Mariana Costa',
    email: 'mariana.costa@empresa.com',
    roleId: 'desc-2',
    departmentId: 'sec-2',
    admissionDate: new Date('2023-06-01'),
    manager: 'Ana Souza',
    isManager: false,
    evaluationCycle: '30 dias',
    status: 'Inativo',
    avatarSeed: '20',
    contracts: [
      {
        id: 'c-3',
        hireDate: new Date('2023-06-01'),
        terminationDate: new Date('2024-01-10'),
        status: 'Inativo',
      },
    ],
  },
  {
    id: 'emp-3',
    name: 'Roberto Almeida',
    email: 'roberto.almeida@empresa.com',
    roleId: 'desc-4',
    departmentId: 'sec-1',
    admissionDate: new Date('2020-01-10'),
    manager: 'Nenhum',
    isManager: true,
    evaluationCycle: 'Normal',
    status: 'Ativo',
    avatarSeed: '3',
    contracts: [
      {
        id: 'c-4',
        hireDate: new Date('2020-01-10'),
        terminationDate: null,
        status: 'Ativo',
      },
    ],
  },
  {
    id: 'emp-4',
    name: 'Fernanda Lima',
    email: 'fernanda.lima@empresa.com',
    roleId: 'desc-5',
    departmentId: 'sec-4',
    admissionDate: new Date('2023-11-20'),
    manager: 'Roberto Almeida',
    isManager: false,
    evaluationCycle: '90 dias',
    status: 'Ativo',
    avatarSeed: '22',
    contracts: [
      {
        id: 'c-5',
        hireDate: new Date('2023-11-20'),
        terminationDate: null,
        status: 'Ativo',
      },
    ],
  },
  {
    id: 'emp-5',
    name: 'Ana Souza',
    email: 'ana.souza@empresa.com',
    roleId: 'desc-3',
    departmentId: 'sec-2',
    admissionDate: new Date('2019-05-15'),
    manager: 'Nenhum',
    isManager: true,
    evaluationCycle: 'Normal',
    status: 'Ativo',
    avatarSeed: '23',
    contracts: [
      {
        id: 'c-6',
        hireDate: new Date('2019-05-15'),
        terminationDate: null,
        status: 'Ativo',
      },
    ],
  },
]

const emptyForm = {
  name: '',
  email: '',
  departmentId: '',
  roleId: '',
  admissionDate: new Date(),
  manager: 'Nenhum',
  isManager: false,
  evaluationCycle: 'Normal',
  status: 'Ativo',
  avatarSeed: '0',
  contracts: [] as Contract[],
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
    status: 'Ativo',
  })
  const [contractToDelete, setContractToDelete] = useState<string | null>(null)

  const availableManagers = employees.filter((e) => e.isManager)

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

  const openDialog = (employee?: typeof emptyForm & { id?: string }) => {
    if (employee) {
      setEditingId(employee.id!)
      setFormData(employee as any)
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
    if (contract) {
      setContractFormData(contract)
    } else {
      setContractFormData({
        id: '',
        hireDate: new Date(),
        terminationDate: null,
        status: 'Ativo',
      })
    }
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
                <TableHead className="text-[#6b7280]">Gestor Resp.</TableHead>
                <TableHead className="text-[#6b7280]">Gestor?</TableHead>
                <TableHead className="text-[#6b7280]">Ciclo Aval.</TableHead>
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
                      {format(emp.admissionDate, 'dd/MM/yyyy')}
                    </TableCell>
                    <TableCell className="text-[#6b7280]">{emp.manager}</TableCell>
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
                    <TableCell className="text-[#6b7280]">{emp.evaluationCycle}</TableCell>
                    <TableCell>
                      {emp.status === 'Ativo' ? (
                        <Badge className="bg-[#f9c3ad] text-[#ea5543] hover:bg-[#f9c3ad] border-none shadow-none">
                          Ativo
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="text-[#6b7280] border-none shadow-none"
                        >
                          {emp.status}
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
                  <TableCell colSpan={8} className="text-center py-8 text-[#6b7280]">
                    Nenhum colaborador encontrado com os filtros atuais.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[750px] w-[95vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden border-[#ea5543]/20 shadow-lg">
          <DialogHeader className="p-6 pb-4 border-b border-[#f9c3ad]/30 shrink-0 bg-background">
            <DialogTitle className="text-xl flex items-center gap-2">
              <div className="w-2 h-6 bg-[#ea5543] rounded-sm" />
              {editingId ? 'Editar Colaborador' : 'Novo Colaborador'}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="dados" className="flex-1 flex flex-col overflow-hidden">
            <div className="px-6 pt-4 shrink-0 bg-background">
              <TabsList className="grid w-full grid-cols-2 bg-muted/40 p-1">
                <TabsTrigger
                  value="dados"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Dados Gerais
                </TabsTrigger>
                <TabsTrigger
                  value="contratos"
                  className="data-[state=active]:text-[#ea5543] data-[state=active]:shadow-sm transition-all"
                >
                  Histórico de Contratos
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
                    <Label className="text-[#6b7280]">Setor</Label>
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
                    <Label className="text-[#6b7280]">Cargo</Label>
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

                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">Data de Admissão</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'w-full justify-start text-left font-normal focus-visible:ring-[#ea5543]',
                            !formData.admissionDate && 'text-muted-foreground',
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.admissionDate ? (
                            format(formData.admissionDate, 'dd/MM/yyyy')
                          ) : (
                            <span>Selecione a data</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={formData.admissionDate}
                          onSelect={(date) =>
                            setFormData({ ...formData, admissionDate: date || new Date() })
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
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
                        <SelectItem value="Nenhum">Nenhum</SelectItem>
                        {availableManagers.map((m) => (
                          <SelectItem key={m.id} value={m.name}>
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[#6b7280]">Ciclo de Avaliação</Label>
                    <Select
                      value={formData.evaluationCycle}
                      onValueChange={(v) => setFormData({ ...formData, evaluationCycle: v })}
                    >
                      <SelectTrigger className="focus:ring-[#ea5543]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Normal">Normal</SelectItem>
                        <SelectItem value="30 dias">30 dias</SelectItem>
                        <SelectItem value="90 dias">90 dias</SelectItem>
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
                    className="bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98]"
                    size="sm"
                  >
                    <Plus className="w-4 h-4 mr-1.5" /> Adicionar Contrato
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
                        <TableHead className="font-medium text-[#6b7280]">Status</TableHead>
                        <TableHead className="font-medium text-[#6b7280] text-right">
                          Ações
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formData.contracts.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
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
                          <TableCell>
                            {contract.status === 'Ativo' ? (
                              <Badge className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none font-medium shadow-none">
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

            <div className="space-y-2">
              <Label className="text-[#6b7280]">Status</Label>
              <Select
                value={contractFormData.status}
                onValueChange={(val) => setContractFormData({ ...contractFormData, status: val })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue placeholder="Status do contrato" />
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
    </div>
  )
}
