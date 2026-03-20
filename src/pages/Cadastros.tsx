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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const initialEmployees = [
  {
    id: 1,
    name: 'Carlos Eduardo',
    role: 'Desenvolvedor Frontend',
    department: 'Tecnologia',
    status: 'Ativo',
    avatarSeed: '1',
  },
  {
    id: 2,
    name: 'Mariana Costa',
    role: 'Analista de RH',
    department: 'Recursos Humanos',
    status: 'Férias',
    avatarSeed: '20',
  },
  {
    id: 3,
    name: 'Roberto Almeida',
    role: 'Gerente de Projetos',
    department: 'Tecnologia',
    status: 'Ativo',
    avatarSeed: '3',
  },
  {
    id: 4,
    name: 'Fernanda Lima',
    role: 'Designer UX/UI',
    department: 'Produto',
    status: 'Ativo',
    avatarSeed: '22',
  },
  {
    id: 5,
    name: 'Lucas Santos',
    role: 'Especialista em Marketing',
    department: 'Marketing',
    status: 'Inativo',
    avatarSeed: '5',
  },
]

export default function Cadastros() {
  const [searchTerm, setSearchTerm] = useState('')
  const [employees, setEmployees] = useState(initialEmployees)

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDelete = (id: number) => {
    setEmployees(employees.filter((emp) => emp.id !== id))
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Ativo':
        return (
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-none">
            Ativo
          </Badge>
        )
      case 'Férias':
        return (
          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-none">
            Férias
          </Badge>
        )
      case 'Inativo':
        return (
          <Badge className="bg-rose-100 text-rose-800 hover:bg-rose-100 border-none">Inativo</Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Colaboradores</h2>
          <p className="text-muted-foreground">Gerencie o quadro de funcionários da empresa.</p>
        </div>
        <Button className="w-full sm:w-auto transition-transform active:scale-[0.98]">
          <Plus className="mr-2 h-4 w-4" /> Novo Cadastro
        </Button>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, cargo ou departamento..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Colaborador</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.map((employee) => (
              <TableRow key={employee.id} className="group hover:bg-muted/50 transition-colors">
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage
                        src={`https://img.usecurling.com/ppl/thumbnail?seed=${employee.avatarSeed}`}
                        alt={employee.name}
                      />
                      <AvatarFallback>{employee.name.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <span>{employee.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{employee.role}</TableCell>
                <TableCell className="text-muted-foreground">{employee.department}</TableCell>
                <TableCell>{getStatusBadge(employee.status)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem className="cursor-pointer">
                        <Edit2 className="mr-2 h-4 w-4" /> Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="cursor-pointer text-destructive focus:text-destructive"
                        onClick={() => handleDelete(employee.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {filteredEmployees.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  Nenhum colaborador encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
