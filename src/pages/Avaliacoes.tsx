import { useState, useMemo } from 'react'
import { ArrowLeft, Edit2, Search, Save, AlertCircle, CheckCircle2 } from 'lucide-react'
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
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { Avaliacao, mockAvaliacoes } from '@/mocks/avaliacoes'

const NotaSelector = ({
  nota,
  onChange,
}: {
  nota: number | string
  onChange: (val: string) => void
}) => {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            'w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea5543] focus-visible:ring-offset-2',
            nota !== '' && nota !== undefined
              ? 'border-[#ea5543] bg-[#ea5543] text-white shadow-md hover:bg-[#ee725f] hover:border-[#ee725f] scale-105'
              : 'border-muted bg-muted/20 text-muted-foreground hover:bg-muted/50 hover:border-[#f9c3ad]',
          )}
        >
          {nota !== '' && nota !== undefined ? nota : '-'}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-5 rounded-2xl shadow-xl border-muted" align="center">
        <div className="space-y-5">
          <h4 className="text-xs font-semibold text-center text-muted-foreground uppercase tracking-widest">
            Escala de Nota (1 a 10)
          </h4>
          <div className="flex flex-wrap justify-center gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <button
                key={n}
                onClick={() => {
                  onChange(n.toString())
                  setOpen(false)
                }}
                className={cn(
                  'w-12 h-12 rounded-full flex items-center justify-center text-base font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea5543] focus-visible:ring-offset-2',
                  nota === n
                    ? 'bg-[#ea5543] text-white shadow-md scale-110 ring-2 ring-offset-1 ring-[#ea5543]'
                    : 'bg-muted/50 hover:bg-[#f9c3ad] hover:text-[#ea5543] text-foreground hover:scale-105',
                )}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex justify-center pt-2 border-t">
            <button
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
              className="text-sm font-medium text-muted-foreground hover:text-destructive transition-colors"
            >
              Limpar nota
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default function Avaliacoes() {
  const { toast } = useToast()
  const [data, setData] = useState<Avaliacao[]>(mockAvaliacoes)
  const [view, setView] = useState<'list' | 'detail'>('list')
  const [selectedEval, setSelectedEval] = useState<Avaliacao | null>(null)

  const [filterColab, setFilterColab] = useState('')
  const [filterGestor, setFilterGestor] = useState('Todos')
  const [filterCiclo, setFilterCiclo] = useState('Todos')

  const gestores = useMemo(() => Array.from(new Set(data.map((d) => d.gestor))), [data])
  const ciclos = useMemo(() => Array.from(new Set(data.map((d) => d.ciclo))), [data])

  const filteredData = useMemo(() => {
    return data.filter((d) => {
      const matchColab = d.colaborador.toLowerCase().includes(filterColab.toLowerCase())
      const matchGestor = filterGestor === 'Todos' || d.gestor === filterGestor
      const matchCiclo = filterCiclo === 'Todos' || d.ciclo === filterCiclo
      return matchColab && matchGestor && matchCiclo
    })
  }, [data, filterColab, filterGestor, filterCiclo])

  const handleOpenDetail = (av: Avaliacao) => {
    setSelectedEval(JSON.parse(JSON.stringify(av)))
    setView('detail')
  }

  const handleSave = () => {
    if (!selectedEval) return
    setData((prev) => prev.map((d) => (d.id === selectedEval.id ? selectedEval : d)))
    setView('list')
    toast({
      title: 'Avaliação Salva',
      description: 'As notas e observações foram atualizadas com sucesso.',
      className: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    })
  }

  const handleNotaChange = (dId: string, cId: string, value: string) => {
    if (!selectedEval) return
    const num = value === '' ? '' : Math.max(1, Math.min(10, Number(value)))
    setSelectedEval((prev) => {
      if (!prev) return prev
      const newDimensoes = prev.dimensoes.map((d) => {
        if (d.id === dId) {
          const newCriterios = d.criterios.map((c) => {
            if (c.id === cId) return { ...c, nota: num }
            return c
          })
          return { ...d, criterios: newCriterios }
        }
        return d
      })
      return { ...prev, dimensoes: newDimensoes }
    })
  }

  const handleObsChange = (dId: string, cId: string, value: string) => {
    if (!selectedEval) return
    setSelectedEval((prev) => {
      if (!prev) return prev
      const newDimensoes = prev.dimensoes.map((d) => {
        if (d.id === dId) {
          const newCriterios = d.criterios.map((c) => {
            if (c.id === cId) return { ...c, observacao: value }
            return c
          })
          return { ...d, criterios: newCriterios }
        }
        return d
      })
      return { ...prev, dimensoes: newDimensoes }
    })
  }

  const getStatusBadge = (status: string) => {
    if (status === 'Concluído') {
      return (
        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none flex items-center gap-1 w-fit">
          <CheckCircle2 className="w-3 h-3" /> Concluído
        </Badge>
      )
    }
    return (
      <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-none flex items-center gap-1 w-fit">
        <AlertCircle className="w-3 h-3" /> Atrasado
      </Badge>
    )
  }

  if (view === 'detail' && selectedEval) {
    return (
      <div className="space-y-6 animate-fade-in pb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setView('list')}
              className="text-muted-foreground hover:text-[#ea5543] hover:bg-[#f9c3ad]/30"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                Detalhes da Avaliação
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Preencha as notas e observações para cada critério.
              </p>
            </div>
          </div>
          <Button
            onClick={handleSave}
            className="bg-[#ea5543] hover:bg-[#ee725f] text-white shrink-0 shadow-sm transition-transform active:scale-[0.98] w-full sm:w-auto"
          >
            <Save className="w-4 h-4 mr-2" /> Salvar Avaliação
          </Button>
        </div>

        <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="grid grid-cols-2 md:flex md:gap-8 gap-4 w-full">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Colaborador</p>
              <p className="font-semibold text-foreground">{selectedEval.colaborador}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Ciclo</p>
              <p className="font-semibold text-foreground">{selectedEval.ciclo}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Data Limite</p>
              <p className="font-semibold text-foreground">{selectedEval.dataLimite}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-1">Status</p>
              {getStatusBadge(selectedEval.status)}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {selectedEval.dimensoes.map((dim) => (
            <div key={dim.id} className="space-y-4">
              <div className="flex items-center gap-3 border-b pb-2">
                <div className="w-1.5 h-6 bg-[#ea5543] rounded-sm" />
                <h3 className="text-lg font-semibold text-foreground">{dim.nome}</h3>
                <Badge variant="secondary" className="bg-muted text-muted-foreground ml-auto">
                  Peso da Dimensão: {dim.peso}%
                </Badge>
              </div>

              <div className="grid gap-4">
                {dim.criterios.map((crit) => (
                  <div
                    key={crit.id}
                    className="bg-background border rounded-xl p-5 shadow-sm space-y-4 transition-colors hover:border-[#ea5543]/30"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-foreground text-base">{crit.titulo}</h4>
                          <Badge
                            variant="outline"
                            className="text-xs text-muted-foreground border-muted-foreground/30"
                          >
                            Peso: {crit.peso}%
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{crit.descricao}</p>
                      </div>

                      <div className="flex flex-col items-center shrink-0 min-w-[80px]">
                        <span className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider text-center">
                          Nota
                        </span>
                        <NotaSelector
                          nota={crit.nota ?? ''}
                          onChange={(val) => handleNotaChange(dim.id, crit.id, val)}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-muted/50 mt-4">
                      <span className="text-xs font-medium text-muted-foreground mb-2 block">
                        Observações / Justificativa
                      </span>
                      <Textarea
                        placeholder="Adicione comentários sobre o desempenho neste critério..."
                        value={crit.observacao ?? ''}
                        onChange={(e) => handleObsChange(dim.id, crit.id, e.target.value)}
                        className="resize-none min-h-[80px] focus-visible:ring-[#ea5543] bg-muted/10"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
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
                <TableHead className="text-[#6b7280]">Data Limite</TableHead>
                <TableHead className="text-[#6b7280]">Status</TableHead>
                <TableHead className="text-right text-[#6b7280]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    Nenhuma avaliação encontrada com os filtros aplicados.
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((av) => (
                  <TableRow key={av.id} className="hover:bg-muted/50 group transition-colors">
                    <TableCell className="font-medium text-foreground">{av.colaborador}</TableCell>
                    <TableCell className="text-muted-foreground">{av.gestor}</TableCell>
                    <TableCell
                      className="text-muted-foreground max-w-[250px] truncate"
                      title={av.ciclo}
                    >
                      {av.ciclo}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{av.dataLimite}</TableCell>
                    <TableCell>{getStatusBadge(av.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDetail(av)}
                        className="text-[#ea5543] hover:text-[#ee725f] hover:bg-[#f9c3ad]/20 font-medium opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      >
                        <Edit2 className="w-4 h-4 mr-2" /> Visualizar / Editar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
