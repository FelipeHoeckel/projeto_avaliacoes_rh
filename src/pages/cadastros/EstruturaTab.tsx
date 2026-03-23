import { useState, useMemo, useEffect } from 'react'
import {
  Folder,
  ChevronRight,
  User,
  Star,
  Maximize2,
  Minimize2,
  Search,
  Loader2,
} from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase/client'

type NodeType = 'dept' | 'manager' | 'employee'

interface NodeData {
  id: string
  name: string
  role?: string
  status?: string
  type: NodeType
  children?: NodeData[]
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
  const isDept = node.type === 'dept'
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

        {node.status && (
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
        )}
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
  const [sectors, setSectors] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [parentFilter, setParentFilter] = useState('Todos')
  const [searchTerm, setSearchTerm] = useState('')
  const [expandSignal, setExpandSignal] = useState(0)
  const [collapseSignal, setCollapseSignal] = useState(0)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      const [resSectors, resColab] = await Promise.all([
        supabase.from('setores').select('*').order('nome'),
        supabase
          .from('colaboradores')
          .select('*, descritivos_funcao(nome, eh_cargo_gestao)')
          .order('nome'),
      ])

      if (resSectors.data) setSectors(resSectors.data)
      if (resColab.data) setEmployees(resColab.data)

      setLoading(false)
    }

    loadData()
  }, [])

  const parentDepts = useMemo(() => sectors.filter((d) => d.setor_pai_id === null), [sectors])

  const buildTree = (
    sectorsList: any[],
    empsList: any[],
    parentId: string | null,
    pFilter: string,
  ): NodeData[] => {
    let currentLevelSectors = sectorsList.filter((s) => s.setor_pai_id === parentId)

    if (parentId === null && pFilter !== 'Todos') {
      currentLevelSectors = currentLevelSectors.filter((s) => s.id === pFilter)
    }

    const nodes: NodeData[] = []

    for (const sector of currentLevelSectors) {
      const sectorEmployees = empsList.filter((e) => e.setor_id === sector.id)

      const managers = sectorEmployees.filter((e) => e.descritivos_funcao?.eh_cargo_gestao)
      const regularEmps = sectorEmployees.filter((e) => !e.descritivos_funcao?.eh_cargo_gestao)

      const managerNodes = managers.map((m) => ({
        id: m.id,
        name: m.nome,
        role: m.descritivos_funcao?.nome || 'Sem cargo',
        status: 'Ativo',
        type: 'manager' as NodeType,
      }))

      const employeeNodes = regularEmps.map((e) => ({
        id: e.id,
        name: e.nome,
        role: e.descritivos_funcao?.nome || 'Sem cargo',
        status: 'Ativo',
        type: 'employee' as NodeType,
      }))

      const childSectorNodes = buildTree(sectorsList, empsList, sector.id, 'Todos')

      const allChildren = [...childSectorNodes, ...managerNodes, ...employeeNodes]

      nodes.push({
        id: sector.id,
        name: sector.nome,
        status: sector.ativo ? 'Ativo' : 'Inativo',
        type: 'dept',
        children: allChildren,
      })
    }

    return nodes
  }

  const filterTree = (nodes: NodeData[], search: string): NodeData[] => {
    if (!search) return nodes

    const lowerSearch = search.toLowerCase()

    return nodes
      .map((node) => {
        const matchesSelf =
          node.name.toLowerCase().includes(lowerSearch) ||
          (node.role && node.role.toLowerCase().includes(lowerSearch))

        let filteredChildren: NodeData[] = []
        if (node.children) {
          filteredChildren = filterTree(node.children, search)
        }

        if (matchesSelf || filteredChildren.length > 0) {
          return { ...node, children: filteredChildren }
        }

        return null
      })
      .filter(Boolean) as NodeData[]
  }

  const treeData = useMemo(() => {
    const fullTree = buildTree(sectors, employees, null, parentFilter)

    if (parentFilter === 'Todos') {
      const unassignedEmps = employees.filter((e) => !e.setor_id)
      if (unassignedEmps.length > 0) {
        const managers = unassignedEmps.filter((e) => e.descritivos_funcao?.eh_cargo_gestao)
        const regularEmps = unassignedEmps.filter((e) => !e.descritivos_funcao?.eh_cargo_gestao)

        const managerNodes = managers.map((m) => ({
          id: m.id,
          name: m.nome,
          role: m.descritivos_funcao?.nome || 'Sem cargo',
          status: 'Ativo',
          type: 'manager' as NodeType,
        }))

        const employeeNodes = regularEmps.map((e) => ({
          id: e.id,
          name: e.nome,
          role: e.descritivos_funcao?.nome || 'Sem cargo',
          status: 'Ativo',
          type: 'employee' as NodeType,
        }))

        fullTree.push({
          id: 'unassigned',
          name: 'Colaboradores Sem Setor',
          type: 'dept',
          children: [...managerNodes, ...employeeNodes],
        })
      }
    }

    return filterTree(fullTree, searchTerm)
  }, [sectors, employees, parentFilter, searchTerm])

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4 bg-card p-4 rounded-xl border shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4 flex-1 w-full">
          <div className="flex-1 space-y-1.5 max-w-sm relative">
            <Label className="text-muted-foreground text-xs font-semibold">
              Buscar na Estrutura
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou cargo..."
                className="pl-9 focus-visible:ring-[#ea5543]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 space-y-1.5 max-w-xs">
            <Label className="text-muted-foreground text-xs font-semibold">Setor Pai</Label>
            <Select
              value={parentFilter}
              onValueChange={(val) => {
                setParentFilter(val)
              }}
            >
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Todos os Setores" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os Setores</SelectItem>
                {parentDepts.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.nome}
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
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[400px] text-muted-foreground gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#ea5543]" />
            <p>Carregando estrutura organizacional...</p>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  )
}
