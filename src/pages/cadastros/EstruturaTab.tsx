import { useState, useMemo, useEffect } from 'react'
import { Folder, Maximize2, Minimize2, Search, Loader2 } from 'lucide-react'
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
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'
import { NodeData, buildTree, filterTree } from './utils'
import { TreeItem } from './components/TreeItem'
import { NodeDetailsModal } from './components/NodeDetailsModal'

import { useAuth } from '@/hooks/use-auth'

export default function EstruturaTab() {
  const { toast } = useToast()
  const { profile, permissionDetails } = useAuth()
  const canEdit = profile?.role === 'Admin' || permissionDetails['estrutura']?.editar === true

  const [sectors, setSectors] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [parentFilter, setParentFilter] = useState('Todos')
  const [searchTerm, setSearchTerm] = useState('')
  const [expandSignal, setExpandSignal] = useState(0)
  const [collapseSignal, setCollapseSignal] = useState(0)

  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const loadData = async () => {
    setLoading(true)
    const [resSectors, resColab] = await Promise.all([
      supabase.from('setores').select('*').order('nome'),
      supabase
        .from('colaboradores')
        .select(
          `
          *,
          historico_cargos(data_ingresso, status, descritivos_funcao(nome, eh_cargo_gestao)),
          historico_setores(data_ingresso, status, setor_id)
        `,
        )
        .eq('status', 'Ativo')
        .order('nome'),
    ])

    if (resSectors.data) setSectors(resSectors.data)
    if (resColab.data) {
      // Map to use derived latest history for structural integrity
      const derivedEmps = resColab.data.map((emp: any) => {
        const activeCargos = (emp.historico_cargos || []).filter((c: any) => c.status === 'Ativo')
        const activeSetores = (emp.historico_setores || []).filter((s: any) => s.status === 'Ativo')

        const sortedCargos = activeCargos.sort(
          (a: any, b: any) =>
            new Date(b.data_ingresso).getTime() - new Date(a.data_ingresso).getTime(),
        )
        const sortedSetores = activeSetores.sort(
          (a: any, b: any) =>
            new Date(b.data_ingresso).getTime() - new Date(a.data_ingresso).getTime(),
        )

        const latestCargo = sortedCargos[0]
        const latestSetor = sortedSetores[0]

        return {
          ...emp,
          setor_id: latestSetor ? latestSetor.setor_id : emp.setor_id,
          descritivos_funcao: latestCargo ? latestCargo.descritivos_funcao : undefined,
        }
      })
      setEmployees(derivedEmps)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const parentDepts = useMemo(() => sectors.filter((d) => d.setor_pai_id === null), [sectors])

  const treeData = useMemo(() => {
    const fullTree = buildTree(sectors, employees, null, parentFilter)
    return filterTree(fullTree, searchTerm)
  }, [sectors, employees, parentFilter, searchTerm])

  const handleView = (node: NodeData) => {
    setSelectedNode(node)
    setIsModalOpen(true)
  }

  const handleEdit = (node: NodeData) => {
    if (!canEdit) {
      return toast({
        title: 'Acesso Negado',
        description: 'Você não tem permissão para editar.',
        variant: 'destructive',
      })
    }
    toast({
      title: 'Editar Registro',
      description: `A edição detalhada de "${node.name}" está em desenvolvimento.`,
    })
  }

  const handleDelete = async (node: NodeData) => {
    if (!canEdit) {
      return toast({
        title: 'Acesso Negado',
        description: 'Você não tem permissão para excluir.',
        variant: 'destructive',
      })
    }
    if (node.type === 'dept') {
      if (node.children && node.children.length > 0) {
        toast({
          title: 'Ação bloqueada',
          description:
            'Não é possível excluir um setor que possui sub-setores ou colaboradores vinculados.',
          variant: 'destructive',
        })
        return
      }
      if (window.confirm(`Tem certeza que deseja excluir o setor "${node.name}"?`)) {
        const { error } = await supabase.from('setores').delete().eq('id', node.id)
        if (error) toast({ title: 'Erro', description: error.message, variant: 'destructive' })
        else {
          toast({ title: 'Sucesso', description: 'Setor excluído.' })
          loadData()
        }
      }
    } else {
      if (window.confirm(`Tem certeza que deseja excluir o colaborador "${node.name}"?`)) {
        const { error } = await supabase.from('colaboradores').delete().eq('id', node.id)
        if (error) toast({ title: 'Erro', description: error.message, variant: 'destructive' })
        else {
          toast({ title: 'Sucesso', description: 'Colaborador excluído.' })
          loadData()
        }
      }
    }
  }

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
            <Select value={parentFilter} onValueChange={setParentFilter}>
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
            className="flex-1 xl:flex-none text-[#ea5543] border-[#ea5543]/30 hover:bg-[#ea5543]/10"
          >
            <Maximize2 className="w-4 h-4 mr-1.5" /> Expandir Todos
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCollapseSignal((s) => s + 1)}
            className="flex-1 xl:flex-none text-muted-foreground hover:bg-muted"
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
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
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

      <NodeDetailsModal
        node={selectedNode}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  )
}
