import React, { useState } from 'react'
import { Search, Eye, Filter, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

// Mock Data
const MOCK_AVALIACOES = [
  {
    id: '1',
    colaborador: 'João Silva',
    gestor: 'Maria Souza',
    ciclo: '2023.2',
    dataLimite: '2023-12-15',
    status: 'Concluído',
  },
  {
    id: '2',
    colaborador: 'Ana Paula Mendes',
    gestor: 'Carlos Silva',
    ciclo: '2023.2',
    dataLimite: '2023-12-15',
    status: 'Atrasado',
  },
  {
    id: '3',
    colaborador: 'Felipe Costa',
    gestor: 'Maria Souza',
    ciclo: '2023.2',
    dataLimite: '2023-12-15',
    status: 'Atrasado',
  },
  {
    id: '4',
    colaborador: 'Juliana Castro',
    gestor: 'Carlos Silva',
    ciclo: '2023.1',
    dataLimite: '2023-06-30',
    status: 'Concluído',
  },
]

const MOCK_DIMENSOES = [
  {
    id: 'd1',
    nome: 'Comportamental',
    peso: 40,
    criterios: [
      {
        id: 'c1',
        nome: 'Trabalho em Equipe',
        descricao: 'Avalia a capacidade de colaborar com colegas e outros setores.',
        peso: 50,
        nota: 8,
        observacao: 'Excelente colaboração nos projetos recentes.',
      },
      {
        id: 'c2',
        nome: 'Comunicação',
        descricao: 'Clareza e objetividade na comunicação escrita e verbal.',
        peso: 50,
        nota: 0,
        observacao: '',
      },
    ],
  },
  {
    id: 'd2',
    nome: 'Técnica',
    peso: 60,
    criterios: [
      {
        id: 'c3',
        nome: 'Qualidade das Entregas',
        descricao: 'Nível de excelência e baixa taxa de retrabalho nas tarefas.',
        peso: 100,
        nota: 0,
        observacao: '',
      },
    ],
  },
]

export default function Avaliacoes() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('Todos')
  const [filterCiclo, setFilterCiclo] = useState('Todos')

  const [selectedAvaliacao, setSelectedAvaliacao] = useState<any>(null)
  const [dimensoes, setDimensoes] = useState(MOCK_DIMENSOES)

  const handleUpdateNota = (dimensaoId: string, criterioId: string, novaNota: number) => {
    setDimensoes((prev) =>
      prev.map((dim) => {
        if (dim.id !== dimensaoId) return dim
        return {
          ...dim,
          criterios: dim.criterios.map((crit) =>
            crit.id === criterioId ? { ...crit, nota: novaNota } : crit,
          ),
        }
      }),
    )
  }

  const handleUpdateObs = (dimensaoId: string, criterioId: string, obs: string) => {
    setDimensoes((prev) =>
      prev.map((dim) => {
        if (dim.id !== dimensaoId) return dim
        return {
          ...dim,
          criterios: dim.criterios.map((crit) =>
            crit.id === criterioId ? { ...crit, observacao: obs } : crit,
          ),
        }
      }),
    )
  }

  const filtered = MOCK_AVALIACOES.filter((av) => {
    const matchBusca =
      av.colaborador.toLowerCase().includes(searchTerm.toLowerCase()) ||
      av.gestor.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = filterStatus === 'Todos' ? true : av.status === filterStatus
    const matchCiclo = filterCiclo === 'Todos' ? true : av.ciclo === filterCiclo
    return matchBusca && matchStatus && matchCiclo
  })

  if (selectedAvaliacao) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto p-4 md:p-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSelectedAvaliacao(null)}
              className="hover:text-[#ea5543] border-[#f9c3ad]/50 hover:bg-[#f9c3ad]/10"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Avaliação: {selectedAvaliacao.colaborador}
              </h1>
              <p className="text-muted-foreground text-sm">
                Gestor: {selectedAvaliacao.gestor} | Ciclo: {selectedAvaliacao.ciclo}
              </p>
            </div>
          </div>
          <Badge
            className={cn(
              'px-3 py-1 shadow-none border-none font-medium',
              selectedAvaliacao.status === 'Concluído'
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-rose-100 text-rose-700',
            )}
          >
            {selectedAvaliacao.status}
          </Badge>
        </div>

        <div className="space-y-8">
          {dimensoes.map((dim) => (
            <div
              key={dim.id}
              className="bg-card border border-[#f9c3ad]/30 rounded-xl shadow-sm overflow-hidden"
            >
              <div className="bg-muted/40 p-4 border-b border-[#f9c3ad]/20 flex justify-between items-center">
                <h2 className="font-semibold text-lg text-foreground flex items-center gap-2">
                  <div className="w-1.5 h-5 bg-[#ea5543] rounded-sm" />
                  {dim.nome}
                </h2>
                <Badge variant="secondary" className="text-[#ea5543] bg-[#f9c3ad]/30 border-none">
                  Peso: {dim.peso}%
                </Badge>
              </div>
              <div className="p-0 divide-y divide-[#f9c3ad]/20">
                {dim.criterios.map((crit) => (
                  <div
                    key={crit.id}
                    className="p-6 space-y-4 hover:bg-[#f9c3ad]/5 transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium text-foreground text-base">{crit.nome}</h3>
                          <Badge
                            variant="outline"
                            className="text-xs text-muted-foreground border-border"
                          >
                            Peso: {crit.peso}%
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{crit.descricao}</p>
                      </div>

                      <div className="shrink-0 flex flex-col items-center sm:items-end gap-2">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          Nota Atribuída
                        </span>
                        <Popover>
                          <PopoverTrigger asChild>
                            <button
                              className={cn(
                                'w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all hover:scale-105 active:scale-95 shadow-sm ring-2 ring-offset-2 ring-transparent focus:outline-none focus:ring-[#ea5543]',
                                crit.nota > 0
                                  ? 'bg-[#ea5543] text-white'
                                  : 'bg-muted text-muted-foreground border border-border hover:border-[#ea5543]/50',
                              )}
                            >
                              {crit.nota > 0 ? crit.nota : '-'}
                            </button>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-auto p-3 border-[#ea5543]/20 shadow-lg"
                            align="end"
                          >
                            <div className="flex gap-2 flex-wrap max-w-[280px]">
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                                <button
                                  key={n}
                                  onClick={() => handleUpdateNota(dim.id, crit.id, n)}
                                  className={cn(
                                    'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
                                    crit.nota === n
                                      ? 'bg-[#ea5543] text-white shadow-md'
                                      : 'bg-muted text-muted-foreground hover:bg-[#f9c3ad]/50 hover:text-[#ea5543]',
                                  )}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground">
                        Observações / Justificativa
                      </label>
                      <Textarea
                        placeholder="Adicione um comentário justificando a nota (opcional)..."
                        value={crit.observacao}
                        onChange={(e) => handleUpdateObs(dim.id, crit.id, e.target.value)}
                        className="resize-none h-20 focus-visible:ring-[#ea5543]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4 pb-12">
          <Button
            className="bg-[#ea5543] hover:bg-[#ee725f] text-white px-8 h-11 text-base shadow-sm transition-transform active:scale-[0.98]"
            onClick={() => setSelectedAvaliacao(null)}
          >
            Salvar Avaliação
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Gestão de Avaliações
          </h1>
          <p className="text-muted-foreground mt-1">
            Acompanhe e realize as avaliações de desempenho da sua equipe.
          </p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-[#f9c3ad]/30 shadow-sm p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por colaborador ou gestor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 focus-visible:ring-[#ea5543] border-[#f9c3ad]/40"
            />
          </div>
          <Select value={filterCiclo} onValueChange={setFilterCiclo}>
            <SelectTrigger className="w-full md:w-[180px] focus:ring-[#ea5543] border-[#f9c3ad]/40">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Ciclo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Ciclos</SelectItem>
              <SelectItem value="2023.1">2023.1</SelectItem>
              <SelectItem value="2023.2">2023.2</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full md:w-[180px] focus:ring-[#ea5543] border-[#f9c3ad]/40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Status</SelectItem>
              <SelectItem value="Concluído">Concluído</SelectItem>
              <SelectItem value="Atrasado">Atrasado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="border border-[#f9c3ad]/30 rounded-md overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="font-semibold text-foreground">Colaborador</TableHead>
                <TableHead className="font-semibold text-foreground">Gestor</TableHead>
                <TableHead className="font-semibold text-foreground">Ciclo</TableHead>
                <TableHead className="font-semibold text-foreground">Data Limite</TableHead>
                <TableHead className="font-semibold text-foreground">Status</TableHead>
                <TableHead className="font-semibold text-foreground text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((av) => (
                <TableRow key={av.id} className="hover:bg-[#f9c3ad]/10 transition-colors">
                  <TableCell className="font-medium">{av.colaborador}</TableCell>
                  <TableCell className="text-muted-foreground">{av.gestor}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="font-medium text-[#ea5543] border-[#f9c3ad] bg-[#f9c3ad]/10 shadow-none"
                    >
                      {av.ciclo}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(av.dataLimite).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    {av.status === 'Concluído' ? (
                      <div className="flex items-center gap-1.5 text-emerald-600 font-medium text-sm">
                        <CheckCircle className="w-4 h-4" /> Concluído
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-rose-600 font-medium text-sm">
                        <AlertCircle className="w-4 h-4" /> Atrasado
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[#ea5543] hover:text-[#ee725f] hover:bg-[#f9c3ad]/20"
                      onClick={() => setSelectedAvaliacao(av)}
                    >
                      <Eye className="w-4 h-4 mr-1.5" />
                      Visualizar/Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    Nenhuma avaliação encontrada com os filtros atuais.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
