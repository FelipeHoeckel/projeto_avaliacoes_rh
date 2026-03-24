import { useState, useMemo } from 'react'
import { Save, Loader2, ShieldCheck, Filter } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'

interface UserPermission {
  id: string
  name: string
  role: string
  status: 'Ativo' | 'Inativo'
  permissions: {
    setores: boolean
    colaboradores: boolean
    descritivos: boolean
    dimensoes: boolean
    criterios: boolean
    avaliacoes: boolean
    pdi: boolean
    pdc: boolean
    relatorios: boolean
  }
}

const mockUsers: UserPermission[] = [
  {
    id: '1',
    name: 'João Silva',
    role: 'Admin',
    status: 'Ativo',
    permissions: {
      setores: true,
      colaboradores: true,
      descritivos: true,
      dimensoes: true,
      criterios: true,
      avaliacoes: true,
      pdi: true,
      pdc: true,
      relatorios: true,
    },
  },
  {
    id: '2',
    name: 'Maria Souza',
    role: 'RH',
    status: 'Ativo',
    permissions: {
      setores: true,
      colaboradores: true,
      descritivos: true,
      dimensoes: true,
      criterios: true,
      avaliacoes: true,
      pdi: true,
      pdc: true,
      relatorios: true,
    },
  },
  {
    id: '3',
    name: 'Carlos Eduardo',
    role: 'Gestor',
    status: 'Ativo',
    permissions: {
      setores: true,
      colaboradores: true,
      descritivos: true,
      dimensoes: false,
      criterios: true,
      avaliacoes: true,
      pdi: true,
      pdc: true,
      relatorios: true,
    },
  },
  {
    id: '4',
    name: 'Ana Costa',
    role: 'Colaborador',
    status: 'Ativo',
    permissions: {
      setores: false,
      colaboradores: false,
      descritivos: true,
      dimensoes: false,
      criterios: false,
      avaliacoes: true,
      pdi: true,
      pdc: true,
      relatorios: false,
    },
  },
  {
    id: '5',
    name: 'Pedro Alves',
    role: 'Gestor',
    status: 'Inativo',
    permissions: {
      setores: true,
      colaboradores: true,
      descritivos: true,
      dimensoes: false,
      criterios: true,
      avaliacoes: true,
      pdi: true,
      pdc: true,
      relatorios: true,
    },
  },
  {
    id: '6',
    name: 'Beatriz Lima',
    role: 'Colaborador',
    status: 'Ativo',
    permissions: {
      setores: false,
      colaboradores: false,
      descritivos: true,
      dimensoes: false,
      criterios: false,
      avaliacoes: true,
      pdi: true,
      pdc: true,
      relatorios: false,
    },
  },
]

export default function PermissoesTab() {
  const { toast } = useToast()
  const [users, setUsers] = useState<UserPermission[]>(mockUsers)
  const [isSaving, setIsSaving] = useState(false)

  const [filterRole, setFilterRole] = useState('Todos')
  const [filterStatus, setFilterStatus] = useState('Todos')

  const handleToggle = (
    userId: string,
    feature: keyof UserPermission['permissions'],
    value: boolean,
  ) => {
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id === userId) {
          return {
            ...user,
            permissions: {
              ...user.permissions,
              [feature]: value,
            },
          }
        }
        return user
      }),
    )
  }

  const handleSave = async () => {
    setIsSaving(true)
    // Simulate API request
    await new Promise((resolve) => setTimeout(resolve, 800))
    setIsSaving(false)

    toast({
      title: 'Permissões atualizadas',
      description: 'A matriz de permissões por usuário foi salva com sucesso.',
    })
  }

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchRole = filterRole === 'Todos' || u.role === filterRole
      const matchStatus = filterStatus === 'Todos' || u.status === filterStatus
      return matchRole && matchStatus
    })
  }, [users, filterRole, filterStatus])

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#f9c3ad]/30 rounded-md">
              <ShieldCheck className="h-5 w-5 text-[#ea5543]" />
            </div>
            <div>
              <CardTitle className="text-xl">Matriz de Permissões</CardTitle>
              <CardDescription>
                Controle granular de acesso às funcionalidades do sistema por usuário.
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white w-full sm:w-auto hidden sm:flex"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Salvar
          </Button>
        </div>
      </CardHeader>

      <CardContent className="px-0 md:px-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 px-4 md:px-0">
          <div className="flex items-center gap-2 w-full sm:w-[200px]">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os Perfis</SelectItem>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Gestor">Gestor</SelectItem>
                <SelectItem value="RH">RH</SelectItem>
                <SelectItem value="Colaborador">Colaborador</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-[200px]">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os Status</SelectItem>
                <SelectItem value="Ativo">Ativos</SelectItem>
                <SelectItem value="Inativo">Inativos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[1200px]">
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[200px] sticky left-0 bg-muted/30 z-10">Usuário</TableHead>
                <TableHead className="text-center">Setores</TableHead>
                <TableHead className="text-center">Colaboradores</TableHead>
                <TableHead className="text-center">Descritivos</TableHead>
                <TableHead className="text-center">Dimensões</TableHead>
                <TableHead className="text-center">Critérios</TableHead>
                <TableHead className="text-center">Avaliações</TableHead>
                <TableHead className="text-center">PDI</TableHead>
                <TableHead className="text-center">PDC</TableHead>
                <TableHead className="text-center">Relatórios</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                    Nenhum usuário encontrado com os filtros selecionados.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-muted/30">
                    <TableCell className="sticky left-0 bg-background/95 backdrop-blur-sm z-10 border-r md:border-r-0">
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{user.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1 py-0 h-4 border-[#ea5543]/20 text-[#ea5543]"
                          >
                            {user.role}
                          </Badge>
                          <span
                            className={`text-[10px] ${user.status === 'Ativo' ? 'text-emerald-500' : 'text-muted-foreground'}`}
                          >
                            {user.status}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={user.permissions.setores}
                        onCheckedChange={(c) => handleToggle(user.id, 'setores', c)}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={user.permissions.colaboradores}
                        onCheckedChange={(c) => handleToggle(user.id, 'colaboradores', c)}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={user.permissions.descritivos}
                        onCheckedChange={(c) => handleToggle(user.id, 'descritivos', c)}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={user.permissions.dimensoes}
                        onCheckedChange={(c) => handleToggle(user.id, 'dimensoes', c)}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={user.permissions.criterios}
                        onCheckedChange={(c) => handleToggle(user.id, 'criterios', c)}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={user.permissions.avaliacoes}
                        onCheckedChange={(c) => handleToggle(user.id, 'avaliacoes', c)}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={user.permissions.pdi}
                        onCheckedChange={(c) => handleToggle(user.id, 'pdi', c)}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={user.permissions.pdc}
                        onCheckedChange={(c) => handleToggle(user.id, 'pdc', c)}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={user.permissions.relatorios}
                        onCheckedChange={(c) => handleToggle(user.id, 'relatorios', c)}
                        className="data-[state=checked]:bg-[#ea5543]"
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="px-4 md:px-6 pt-4 pb-6 sm:hidden border-t mt-4">
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full bg-[#ea5543] hover:bg-[#ea5543]/90 text-white"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Salvar Alterações
        </Button>
      </CardFooter>
    </Card>
  )
}
