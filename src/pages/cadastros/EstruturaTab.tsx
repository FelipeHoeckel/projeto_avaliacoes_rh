import { useState, useMemo } from 'react'
import { Building2, ChevronRight } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

type NodeType = 'sector' | 'manager' | 'employee'

interface NodeData {
  id: string
  name: string
  role?: string
  status: string
  type: NodeType
  avatarSeed?: string
  children?: NodeData[]
}

const MOCK_SECTORS = [
  { id: 's1', name: 'Tecnologia', status: 'Ativo' },
  { id: 's2', name: 'Recursos Humanos', status: 'Ativo' },
  { id: 's3', name: 'Vendas', status: 'Ativo' },
]

const MOCK_EMPLOYEES = [
  {
    id: 'e1',
    name: 'Roberto Almeida',
    role: 'Diretor de Tecnologia',
    department: 'Tecnologia',
    isManager: true,
    manager: null,
    status: 'Ativo',
    avatarSeed: '3',
  },
  {
    id: 'e2',
    name: 'João Silva',
    role: 'Líder Técnico',
    department: 'Tecnologia',
    isManager: true,
    manager: 'e1',
    status: 'Ativo',
    avatarSeed: '12',
  },
  {
    id: 'e3',
    name: 'Carlos Eduardo',
    role: 'Dev Frontend',
    department: 'Tecnologia',
    isManager: false,
    manager: 'e2',
    status: 'Ativo',
    avatarSeed: '1',
  },
  {
    id: 'e4',
    name: 'Fernanda Lima',
    role: 'Designer UX/UI',
    department: 'Tecnologia',
    isManager: false,
    manager: 'e1',
    status: 'Ativo',
    avatarSeed: '22',
  },
  {
    id: 'e5',
    name: 'Ana Souza',
    role: 'Gerente de RH',
    department: 'Recursos Humanos',
    isManager: true,
    manager: null,
    status: 'Ativo',
    avatarSeed: '23',
  },
  {
    id: 'e6',
    name: 'Mariana Costa',
    role: 'Analista de RH',
    department: 'Recursos Humanos',
    isManager: false,
    manager: 'e5',
    status: 'Inativo',
    avatarSeed: '20',
  },
  {
    id: 'e7',
    name: 'Marcos Paulo',
    role: 'Diretor de Vendas',
    department: 'Vendas',
    isManager: true,
    manager: null,
    status: 'Ativo',
    avatarSeed: '30',
  },
  {
    id: 'e8',
    name: 'Juliana Silva',
    role: 'Executiva de Contas',
    department: 'Vendas',
    isManager: false,
    manager: 'e7',
    status: 'Ativo',
    avatarSeed: '31',
  },
]

function buildEmployeeNode(emp: any, allEmps: any[]): NodeData {
  const subs = allEmps.filter((e) => e.manager === emp.id)
  return {
    id: emp.id,
    name: emp.name,
    role: emp.role,
    status: emp.status,
    type: emp.isManager ? 'manager' : 'employee',
    avatarSeed: emp.avatarSeed,
    children: subs.length > 0 ? subs.map((s) => buildEmployeeNode(s, allEmps)) : undefined,
  }
}

function TreeItem({ node }: { node: NodeData }) {
  const hasChildren = node.children && node.children.length > 0
  const isSector = node.type === 'sector'

  return (
    <Collapsible defaultOpen>
      <CollapsibleTrigger className="group flex items-center gap-3 w-fit min-w-[280px] max-w-sm mb-3 bg-card hover:bg-muted/50 p-2.5 pr-4 rounded-xl border border-transparent shadow-sm hover:border-[#ea5543]/40 transition-all text-left">
        <div className="flex items-center justify-center w-5 h-5 shrink-0">
          {hasChildren ? (
            <ChevronRight className="h-4 w-4 text-[#ea5543] transition-transform duration-200 group-data-[state=open]:rotate-90" />
          ) : (
            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
          )}
        </div>

        {isSector ? (
          <div className="p-2 bg-[#f9c3ad]/50 text-[#ea5543] rounded-lg shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
        ) : (
          <Avatar className="h-10 w-10 border border-muted shrink-0">
            <AvatarImage src={`https://img.usecurling.com/ppl/thumbnail?seed=${node.avatarSeed}`} />
            <AvatarFallback>{node.name.substring(0, 2)}</AvatarFallback>
          </Avatar>
        )}

        <div className="flex flex-col flex-1 min-w-[120px] overflow-hidden">
          <span className="font-semibold text-sm text-foreground truncate">{node.name}</span>
          {node.role && <span className="text-xs text-muted-foreground truncate">{node.role}</span>}
        </div>

        <Badge
          className={cn(
            'ml-2 font-medium shrink-0',
            node.status === 'Ativo'
              ? 'bg-[#f9c3ad] text-[#ea5543] hover:bg-[#f9c3ad] border-none'
              : 'bg-muted text-muted-foreground border-none',
          )}
        >
          {node.status}
        </Badge>
      </CollapsibleTrigger>

      {hasChildren && (
        <CollapsibleContent>
          <div className="pl-6 border-l-2 border-border ml-[21px] pt-1 space-y-1 relative">
            {node.children!.map((child) => (
              <div key={child.id} className="relative">
                <div className="absolute top-7 -left-6 w-6 h-[2px] bg-border" />
                <TreeItem node={child} />
              </div>
            ))}
          </div>
        </CollapsibleContent>
      )}
    </Collapsible>
  )
}

export default function EstruturaTab() {
  const [filter, setFilter] = useState('Todos')

  const treeData = useMemo(() => {
    const filteredSectors =
      filter === 'Todos' ? MOCK_SECTORS : MOCK_SECTORS.filter((s) => s.name === filter)

    return filteredSectors.map((sector) => {
      const topManagers = MOCK_EMPLOYEES.filter(
        (e) => e.department === sector.name && e.isManager && !e.manager,
      )
      return {
        id: sector.id,
        name: sector.name,
        status: sector.status,
        type: 'sector' as NodeType,
        children: topManagers.map((tm) => buildEmployeeNode(tm, MOCK_EMPLOYEES)),
      }
    })
  }, [filter])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-full sm:w-[250px] focus:ring-[#ea5543]">
            <SelectValue placeholder="Filtrar por setor..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todos">Todos os Setores</SelectItem>
            {MOCK_SECTORS.map((s) => (
              <SelectItem key={s.id} value={s.name}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card rounded-xl border shadow-sm p-6 overflow-x-auto min-h-[500px]">
        <div className="min-w-max">
          {treeData.map((sector) => (
            <TreeItem key={sector.id} node={sector} />
          ))}
          {treeData.length === 0 && (
            <p className="text-muted-foreground text-center py-8">Nenhuma estrutura encontrada.</p>
          )}
        </div>
      </div>
    </div>
  )
}
