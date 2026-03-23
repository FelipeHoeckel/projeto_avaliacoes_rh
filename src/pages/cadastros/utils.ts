import { supabase } from '@/lib/supabase/client'

export type NodeType = 'dept' | 'manager' | 'employee'

export interface NodeData {
  id: string
  name: string
  role?: string
  status?: string
  type: NodeType
  children?: NodeData[]
  rawData?: any
}

export const buildTree = (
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

    const managerNodes: NodeData[] = managers.map((m) => ({
      id: m.id,
      name: m.nome,
      role: m.descritivos_funcao?.nome || 'Sem cargo',
      status: 'Ativo',
      type: 'manager',
      rawData: m,
    }))

    const employeeNodes: NodeData[] = regularEmps.map((e) => ({
      id: e.id,
      name: e.nome,
      role: e.descritivos_funcao?.nome || 'Sem cargo',
      status: 'Ativo',
      type: 'employee',
      rawData: e,
    }))

    const childSectorNodes = buildTree(sectorsList, empsList, sector.id, 'Todos')
    const allChildren = [...childSectorNodes, ...managerNodes, ...employeeNodes]

    nodes.push({
      id: sector.id,
      name: sector.nome,
      status: sector.ativo ? 'Ativo' : 'Inativo',
      type: 'dept',
      children: allChildren,
      rawData: sector,
    })
  }

  return nodes
}

export const filterTree = (nodes: NodeData[], search: string): NodeData[] => {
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
