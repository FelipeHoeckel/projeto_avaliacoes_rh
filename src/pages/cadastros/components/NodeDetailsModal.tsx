import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Loader2, Users } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { supabase } from '@/lib/supabase/client'
import { NodeData } from '../utils'

interface Props {
  node: NodeData | null
  isOpen: boolean
  onClose: () => void
}

export function NodeDetailsModal({ node, isOpen, onClose }: Props) {
  const [history, setHistory] = useState<any[]>([])
  const [subordinates, setSubordinates] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!node || !isOpen) return

    const loadData = async () => {
      setLoading(true)
      try {
        if (node.type === 'employee' || node.type === 'manager') {
          const { data: hist } = await supabase
            .from('historico_contratos')
            .select('*')
            .eq('colaborador_id', node.id)
            .order('data_contratacao', { ascending: false })
          setHistory(hist || [])

          if (node.type === 'manager') {
            const { data: histSetores } = await supabase
              .from('historico_setores')
              .select(
                'colaboradores(*, historico_cargos(status, descritivos_funcao(nome, eh_cargo_gestao)))',
              )
              .eq('setor_id', node.rawData.setor_id)
              .eq('status', 'Ativo')

            const subs = (histSetores || [])
              .map((hs: any) => {
                const colab = hs.colaboradores
                if (!colab) return null
                const activeCargo =
                  (colab.historico_cargos || []).find((c: any) => c.status === 'Ativo') ||
                  (colab.historico_cargos || [])[0]
                return {
                  ...colab,
                  descritivos_funcao: activeCargo?.descritivos_funcao || null,
                }
              })
              .filter(Boolean)

            setSubordinates(subs.filter((s: any) => !s.descritivos_funcao?.eh_cargo_gestao))
          }
        } else if (node.type === 'dept') {
          const subs =
            node.children?.filter((c) => c.type === 'employee' || c.type === 'manager') || []
          setSubordinates(subs)
        }
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [node, isOpen])

  if (!node) return null

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-'
    return format(new Date(dateStr), 'dd/MM/yyyy', { locale: ptBR })
  }

  return (
    <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            {node.name}
            <Badge className="bg-[#f9c3ad] text-[#ea5543] border-none font-medium">
              {node.role || (node.type === 'dept' ? 'Setor' : '')}
            </Badge>
          </DialogTitle>
          <DialogDescription>Detalhes e informações do registro selecionado.</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#ea5543]" />
          </div>
        ) : (
          <div className="space-y-8 py-4">
            {node.type !== 'dept' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-muted/30 p-5 rounded-xl border border-border/50">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    CPF
                  </p>
                  <p className="text-sm font-medium">{node.rawData?.cpf || 'Não informado'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    Email
                  </p>
                  <p className="text-sm font-medium">{node.rawData?.email || 'Não informado'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    Telefone
                  </p>
                  <p className="text-sm font-medium">{node.rawData?.telefone || 'Não informado'}</p>
                </div>
              </div>
            )}

            {(node.type === 'employee' || node.type === 'manager') && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#ea5543]" />
                  Histórico de Contratos
                </h4>
                <div className="border rounded-xl overflow-hidden">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead>Data Contratação</TableHead>
                        <TableHead>Data Desligamento</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {history.length > 0 ? (
                        history.map((h) => (
                          <TableRow key={h.id}>
                            <TableCell className="font-medium">
                              {formatDate(h.data_contratacao)}
                            </TableCell>
                            <TableCell>{formatDate(h.data_desligamento)}</TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={2} className="text-center text-muted-foreground py-4">
                            Nenhum contrato encontrado
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {(node.type === 'dept' || node.type === 'manager') && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#ea5543]" />
                  {node.type === 'dept' ? 'Colaboradores no Setor' : 'Equipe sob Gestão'}
                  <Badge variant="secondary" className="ml-2 font-normal text-xs h-5 px-1.5">
                    {subordinates.length}
                  </Badge>
                </h4>
                <div className="border rounded-xl overflow-hidden">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Cargo / Função</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {subordinates.length > 0 ? (
                        subordinates.map((sub) => (
                          <TableRow key={sub.id}>
                            <TableCell className="font-medium">{sub.nome || sub.name}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {sub.descritivos_funcao?.nome || sub.role || 'Sem cargo'}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={2} className="text-center text-muted-foreground py-4">
                            Nenhum colaborador vinculado
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
