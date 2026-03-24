import { useState, useMemo } from 'react'
import { Eye, Edit2, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Avaliacao, mockAvaliacoes } from '@/mocks/avaliacoes'
import { AvaliacaoDialog } from '@/components/avaliacoes/AvaliacaoDialog'

export default function Avaliacoes() {
  const { toast } = useToast()
  const [data, setData] = useState<Avaliacao[]>(mockAvaliacoes)
  const [filterColab, setFilterColab] = useState('')
  const [filterGestor, setFilterGestor] = useState('Todos')
  const [filterCiclo, setFilterCiclo] = useState('Todos')
  const [filterStatus, setFilterStatus] = useState('Todos')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedEval, setSelectedEval] = useState<Avaliacao | null>(null)
  const [isViewOnly, setIsViewOnly] = useState(false)

  const gestores = useMemo(() => Array.from(new Set(data.map((d) => d.gestor))), [data])
  const ciclos = useMemo(() => Array.from(new Set(data.map((d) => d.ciclo))), [data])

  const filteredData = useMemo(() => {
    return data.filter((d) => {
      const matchColab = d.colaborador.toLowerCase().includes(filterColab.toLowerCase())
      const matchGestor = filterGestor === 'Todos' || d.gestor === filterGestor
      const matchCiclo = filterCiclo === 'Todos' || d.ciclo === filterCiclo
      const matchStatus = filterStatus === 'Todos' || d.status === filterStatus
      return matchColab && matchGestor && matchCiclo && matchStatus
    })
  }, [data, filterColab, filterGestor, filterCiclo, filterStatus])

  const handleOpenDialog = (av: Avaliacao, viewOnly: boolean) => {
    setSelectedEval(av)
    setIsViewOnly(viewOnly)
    setDialogOpen(true)
  }

  const handleSave = (updated: Avaliacao) => {
    setData((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
    setDialogOpen(false)
    toast({
      title: 'Avaliação Salva',
      description: 'As notas foram atualizadas com sucesso.',
      className: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Em Andamento':
        return (
          <Badge className="bg-[#f9c3ad]/30 text-[#ea5543] hover:bg-[#f9c3ad]/50 border-none">
            Em Andamento
          </Badge>
        )
      case 'Concluída':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none">
            Concluída
          </Badge>
        )
      case 'Atrasada':
        return (
          <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-none">
            Atrasada
          </Badge>
        )
      default:
        return <Badge variant="secondary">Pendente</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <div className="w-2 h-6 bg-[#ea5543] rounded-sm" />
          Avaliações
        </h2>
        <p className="text-muted-foreground mt-1">
          Gerencie e acompanhe as campanhas de feedback e performance.
        </p>
      </div>

      <div className="flex flex-col xl:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por colaborador..."
            className="pl-9 focus-visible:ring-[#ea5543]"
            value={filterColab}
            onChange={(e) => setFilterColab(e.target.value)}
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto">
          <Select value={filterGestor} onValueChange={setFilterGestor}>
            <SelectTrigger className="w-full sm:w-[180px] focus:ring-[#ea5543]">
              <SelectValue placeholder="Gestor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos Gestores</SelectItem>
              {gestores.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterCiclo} onValueChange={setFilterCiclo}>
            <SelectTrigger className="w-full sm:w-[220px] focus:ring-[#ea5543]">
              <SelectValue placeholder="Ciclo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos Ciclos</SelectItem>
              {ciclos.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-[160px] focus:ring-[#ea5543]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos Status</SelectItem>
              <SelectItem value="Pendente">Pendente</SelectItem>
              <SelectItem value="Em Andamento">Em Andamento</SelectItem>
              <SelectItem value="Concluída">Concluída</SelectItem>
              <SelectItem value="Atrasada">Atrasada</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table className="min-w-[1000px]">
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[#6b7280]">Colaborador</TableHead>
                <TableHead className="text-[#6b7280]">Gestor</TableHead>
                <TableHead className="text-[#6b7280]">Ciclo</TableHead>
                <TableHead className="text-[#6b7280]">Data Início</TableHead>
                <TableHead className="text-[#6b7280]">Data Fim</TableHead>
                <TableHead className="text-[#6b7280]">Status</TableHead>
                <TableHead className="text-right text-[#6b7280]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    Nenhuma avaliação encontrada com os filtros aplicados.
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((av) => (
                  <TableRow key={av.id} className="hover:bg-muted/50 group transition-colors">
                    <TableCell className="font-medium text-foreground">{av.colaborador}</TableCell>
                    <TableCell className="text-muted-foreground">{av.gestor}</TableCell>
                    <TableCell
                      className="text-muted-foreground max-w-[200px] truncate"
                      title={av.ciclo}
                    >
                      {av.ciclo}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{av.dataInicio}</TableCell>
                    <TableCell className="text-muted-foreground">{av.dataFim}</TableCell>
                    <TableCell>{getStatusBadge(av.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(av, true)}
                          className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                          title="Visualizar"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(av, false)}
                          className="h-8 w-8 text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <AvaliacaoDialog
        avaliacao={selectedEval}
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
        isViewOnly={isViewOnly}
        onSave={handleSave}
      />
    </div>
  )
}
