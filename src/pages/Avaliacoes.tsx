import React, { useState } from 'react'
import { Search, Eye, Filter, CheckCircle, AlertCircle, User } from 'lucide-react'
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
import { mockAvaliacoes, Avaliacao } from '@/mocks/avaliacoes'
import { AvaliacaoDetalhe } from '@/components/AvaliacaoDetalhe'

export default function Avaliacoes() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterGestor, setFilterGestor] = useState('Todos')
  const [filterStatus, setFilterStatus] = useState('Todos')
  const [filterCiclo, setFilterCiclo] = useState('Todos')

  const [selectedAvaliacao, setSelectedAvaliacao] = useState<Avaliacao | null>(null)

  const gestores = Array.from(new Set(mockAvaliacoes.map((a) => a.gestor)))

  const filtered = mockAvaliacoes.filter((av) => {
    const matchBusca = av.colaborador.toLowerCase().includes(searchTerm.toLowerCase())
    const matchGestor = filterGestor === 'Todos' ? true : av.gestor === filterGestor
    const matchStatus = filterStatus === 'Todos' ? true : av.status === filterStatus
    const matchCiclo = filterCiclo === 'Todos' ? true : av.ciclo === filterCiclo
    return matchBusca && matchGestor && matchStatus && matchCiclo
  })

  if (selectedAvaliacao) {
    return (
      <AvaliacaoDetalhe avaliacao={selectedAvaliacao} onClose={() => setSelectedAvaliacao(null)} />
    )
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Gestão de Avaliações</h1>
        <p className="text-muted-foreground mt-1">
          Acompanhe e realize as avaliações de desempenho da sua equipe de forma inteligente.
        </p>
      </div>

      <div className="bg-card rounded-xl border border-[#f9c3ad]/30 shadow-sm p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por colaborador..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 focus-visible:ring-[#ea5543] border-[#f9c3ad]/40"
            />
          </div>
          <Select value={filterGestor} onValueChange={setFilterGestor}>
            <SelectTrigger className="w-full md:w-[200px] focus:ring-[#ea5543] border-[#f9c3ad]/40">
              <User className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Gestor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Gestores</SelectItem>
              {gestores.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterCiclo} onValueChange={setFilterCiclo}>
            <SelectTrigger className="w-full md:w-[180px] focus:ring-[#ea5543] border-[#f9c3ad]/40">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Ciclo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os Ciclos</SelectItem>
              <SelectItem value="30 dias">30 dias</SelectItem>
              <SelectItem value="90 dias">90 dias</SelectItem>
              <SelectItem value="365 dias">365 dias</SelectItem>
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
                    {new Date(av.dataLimite).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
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
