import { useState, useMemo, useEffect } from 'react'
import { Folder, ChevronRight, User, Star, Maximize2, Minimize2 } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

type NodeType = 'parent_dept' | 'child_dept' | 'manager' | 'employee'

interface NodeData {
  id: string
  name: string
  role?: string
  status: string
  type: NodeType
  children?: NodeData[]
}

const MOCK_DEPARTMENTS = [
  { id: 'd1', name: 'Tecnologia da Informação', parentId: null, status: 'Ativo' },
  { id: 'd2', name: 'Desenvolvimento', parentId: 'd1', status: 'Ativo' },
  { id: 'd3', name: 'Infraestrutura', parentId: 'd1', status: 'Ativo' },
  { id: 'd4', name: 'Operações', parentId: null, status: 'Ativo' },
  { id: 'd5', name: 'Recursos Humanos', parentId: 'd4', status: 'Ativo' },
  { id: 'd6', name: 'Financeiro', parentId: 'd4', status: 'Ativo' },
]

const MOCK_EMPLOYEES = [
  // Tecnologia > Desenvolvimento
  {
    id: 'e1',
    name: 'Roberto Almeida',
    role: 'Diretor de Tecnologia',
    departmentId: 'd2',
    isManager: true,
    managerId: null,
    status: 'Ativo',
  },
  {
    id: 'e2',
    name: 'João Silva',
    role: 'Líder Técnico',
    departmentId: 'd2',
    isManager: true,
    managerId: 'e1',
    status: 'Ativo',
  },
  {
    id: 'e3',
    name: 'Carlos Eduardo',
    role: 'Dev Frontend',
    departmentId: 'd2',
    isManager: false,
    managerId: 'e2',
    status: 'Ativo',
  },
  {
    id: 'e4',
    name: 'Fernanda Lima',
    role: 'Designer UX/UI',
    departmentId: 'd2',
    isManager: false,
    managerId: 'e1',
    status: 'Ativo',
  },
  // Tecnologia > Infraestrutura
  {
    id: 'e9',
    name: 'Ricardo Santos',
    role: 'Gerente de Redes',
    departmentId: 'd3',
    isManager: true,
    managerId: null,
    status: 'Ativo',
  },
  {
    id: 'e10',
    name: 'Lucas Mendes',
    role: 'Analista de Infra',
    departmentId: 'd3',
    isManager: false,
    managerId: 'e9',
    status: 'Ativo',
  },
  // Operações > RH
  {
    id: 'e5',
    name: 'Ana Souza',
    role: 'Gerente de RH',
    departmentId: 'd5',
    isManager: true,
    managerId: null,
    status: 'Ativo',
  },
  {
    id: 'e6',
    name: 'Mariana Costa',
    role: 'Analista de RH',
    departmentId: 'd5',
    isManager: false,
    managerId: 'e5',
    status: 'Em férias',
  },
  // Operações > Financeiro
  {
    id: 'e7',
    name: 'Marcos Paulo',
    role: 'Diretor Financeiro',
    departmentId: 'd6',
    isManager: true,
    managerId: null,
    status: 'Ativo',
  },
  {
    id: 'e8',
    name: 'Juliana Silva',
    role: 'Analista Financeiro',
    departmentId: 'd6',
    isManager: false,
    managerId: 'e7',
    status: 'Ativo',
  },
]

function buildEmployeeNode(emp: any, allEmps: any[]): NodeData {
  const subs = allEmps.filter((e) => e.managerId === emp.id)
  return {
    id: emp.id,
    name: emp.name,
    role: emp.role,
    status: emp.status,
    type: emp.isManager ? 'manager' : 'employee',
    children: subs.length > 0 ? subs.map((s) => buildEmployeeNode(s, allEmps)) : undefined,
  }
}

function TreeItem({
  node,
  level = 0,
  expandSignal,
  collapseSignal,
}: {
  node: NodeData
  level?: number
  expandSignal: number
  collapseSignal: number
}) {
  const hasChildren = node.children && node.children.length > 0
  const isDept = node.type === 'parent_dept' || node.type === 'child_dept'
  const isManager = node.type === 'manager'
  const isEmployee = node.type === 'employee'

  const [isOpen, setIsOpen] = useState(isDept)

  useEffect(() => {
    if (expandSignal > 0 && hasChildren) setIsOpen(true)
  }, [expandSignal, hasChildren])

  useEffect(() => {
    if (collapseSignal > 0 && hasChildren) setIsOpen(false)
  }, [collapseSignal, hasChildren])

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger
        disabled={!hasChildren}
        className={cn(
          'group flex items-center gap-3 w-full sm:w-fit min-w-[280px] max-w-lg mb-2 bg-card p-2.5 pr-4 rounded-xl border border-border shadow-sm transition-all text-left',
          hasChildren
            ? 'hover:bg-[#f9c3ad]/10 hover:border-[#ea5543]/40 cursor-pointer'
            : 'cursor-default opacity-95',
        )}
      >
        <div className="flex items-center justify-center w-5 h-5 shrink-0">
          {hasChildren ? (
            <ChevronRight className="h-4 w-4 text-[#ea5543] transition-transform duration-200 group-data-[state=open]:rotate-90" />
          ) : (
            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
          )}
        </div>

        <div
          className={cn(
            'p-2 rounded-lg shrink-0 flex items-center justify-center',
            isDept && 'bg-[#ea5543]/10 text-[#ea5543]',
            isManager && 'bg-[#f9c3ad]/40 text-[#ea5543]',
            isEmployee && 'bg-muted text-muted-foreground',
          )}
        >
          {isDept && <Folder className="h-4 w-4" />}
          {isManager && (
            <div className="relative">
              <User className="h-4 w-4" />
              <Star className="absolute -bottom-1.5 -right-1.5 h-3 w-3 fill-[#ea5543] text-[#ea5543]" />
            </div>
          )}
          {isEmployee && <User className="h-4 w-4" />}
        </div>

        <div className="flex flex-col flex-1 min-w-[120px] overflow-hidden">
          <span className="font-semibold text-sm text-foreground truncate">{node.name}</span>
          {node.role && <span className="text-xs text-muted-foreground truncate">{node.role}</span>}
          {isDept && !node.role && (
            <span className="text-xs text-muted-foreground truncate">Setor</span>
          )}
        </div>

        <Badge
          className={cn(
            'ml-2 font-medium shrink-0 text-[10px] h-5',
            node.status === 'Ativo'
              ? 'bg-[#ea5543]/10 text-[#ea5543] hover:bg-[#ea5543]/20 border-none shadow-none'
              : 'bg-muted text-muted-foreground border-none shadow-none',
          )}
        >
          {node.status}
        </Badge>
      </CollapsibleTrigger>

      {hasChildren && (
        <CollapsibleContent>
          <div className="pl-6 border-l-2 border-[#f9c3ad]/50 ml-[21px] pt-1 space-y-1 relative">
            {node.children!.map((child) => (
              <div key={child.id} className="relative">
                <div className="absolute top-6 -left-6 w-6 h-[2px] bg-[#f9c3ad]/50" />
                <TreeItem
                  node={child}
                  level={level + 1}
                  expandSignal={expandSignal}
                  collapseSignal={collapseSignal}
                />
              </div>
            ))}
          </div>
        </CollapsibleContent>
      )}
    </Collapsible>
  )
}

export default function EstruturaTab() {
  const [parentFilter, setParentFilter] = useState('Todos')
  const [childFilter, setChildFilter] = useState('Todos')
  const [expandSignal, setExpandSignal] = useState(0)
  const [collapseSignal, setCollapseSignal] = useState(0)

  const parentDepts = useMemo(() => MOCK_DEPARTMENTS.filter((d) => d.parentId === null), [])

  const availableChildDepts = useMemo(() => {
    if (parentFilter === 'Todos') {
      return MOCK_DEPARTMENTS.filter((d) => d.parentId !== null)
    }
    return MOCK_DEPARTMENTS.filter((d) => d.parentId === parentFilter)
  }, [parentFilter])

  const treeData = useMemo(() => {
    let rootDepts = MOCK_DEPARTMENTS.filter((d) => d.parentId === null)

    if (parentFilter !== 'Todos') {
      rootDepts = rootDepts.filter((d) => d.id === parentFilter)
    }

    return rootDepts
      .map((parentDept) => {
        let childDepts = MOCK_DEPARTMENTS.filter((d) => d.parentId === parentDept.id)

        if (childFilter !== 'Todos') {
          childDepts = childDepts.filter((d) => d.id === childFilter)
        }

        const childrenNodes = childDepts.map((childDept) => {
          const deptManagers = MOCK_EMPLOYEES.filter(
            (e) => e.departmentId === childDept.id && e.isManager && e.managerId === null,
          )
          const directEmployees = MOCK_EMPLOYEES.filter(
            (e) => e.departmentId === childDept.id && !e.isManager && e.managerId === null,
          )

          const managerNodes = deptManagers.map((mgr) => buildEmployeeNode(mgr, MOCK_EMPLOYEES))
          const employeeNodes = directEmployees.map((emp) => buildEmployeeNode(emp, MOCK_EMPLOYEES))

          return {
            id: childDept.id,
            name: childDept.name,
            type: 'child_dept' as NodeType,
            status: childDept.status,
            children: [...managerNodes, ...employeeNodes],
          }
        })

        return {
          id: parentDept.id,
          name: parentDept.name,
          type: 'parent_dept' as NodeType,
          status: parentDept.status,
          children: childrenNodes,
        }
      })
      .filter((parent) =>
        parentFilter !== 'Todos'
          ? true
          : childFilter === 'Todos' || (parent.children && parent.children.length > 0),
      )
  }, [parentFilter, childFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4 bg-card p-4 rounded-xl border shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4 flex-1 w-full">
          <div className="flex-1 space-y-1.5">
            <Label className="text-muted-foreground text-xs font-semibold">
              Setor Pai (Departamento)
            </Label>
            <Select
              value={parentFilter}
              onValueChange={(val) => {
                setParentFilter(val)
                setChildFilter('Todos')
              }}
            >
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Todos os Setores" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os Setores</SelectItem>
                {parentDepts.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 space-y-1.5">
            <Label className="text-muted-foreground text-xs font-semibold">
              Setor Filho (Área)
            </Label>
            <Select
              value={childFilter}
              onValueChange={setChildFilter}
              disabled={parentFilter !== 'Todos' && availableChildDepts.length === 0}
            >
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Todas as Áreas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todas as Áreas</SelectItem>
                {availableChildDepts.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full xl:w-auto shrink-0 pt-2 xl:pt-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpandSignal((s) => s + 1)}
            className="flex-1 xl:flex-none text-[#ea5543] border-[#ea5543]/30 hover:bg-[#ea5543]/10 transition-colors"
          >
            <Maximize2 className="w-4 h-4 mr-1.5" /> Expandir Todos
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCollapseSignal((s) => s + 1)}
            className="flex-1 xl:flex-none text-muted-foreground hover:bg-muted transition-colors"
          >
            <Minimize2 className="w-4 h-4 mr-1.5" /> Colapsar Todos
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm p-4 sm:p-6 overflow-x-auto min-h-[500px]">
        <div className="min-w-max pb-10">
          {treeData.map((node) => (
            <TreeItem
              key={node.id}
              node={node}
              expandSignal={expandSignal}
              collapseSignal={collapseSignal}
            />
          ))}
          {treeData.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Folder className="h-12 w-12 mb-3 text-muted" />
              <p>Nenhuma estrutura encontrada para os filtros selecionados.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
