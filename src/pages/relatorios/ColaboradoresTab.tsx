import { useState, useMemo } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { FileText, FileSpreadsheet } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'

const mockColaboradores = [
  {
    id: 1,
    nome: 'Ana Souza',
    cpf: '111.222.333-44',
    email: 'ana.souza@empresa.com',
    cargo: 'Analista de RH',
    setor: 'Recursos Humanos',
    status: 'Ativo',
    dataAdmissao: '2023-01-15',
  },
  {
    id: 2,
    nome: 'Carlos Eduardo',
    cpf: '222.333.444-55',
    email: 'carlos.eduardo@empresa.com',
    cargo: 'Dev Frontend',
    setor: 'Tecnologia',
    status: 'Ativo',
    dataAdmissao: '2022-08-10',
  },
  {
    id: 3,
    nome: 'Mariana Costa',
    cpf: '333.444.555-66',
    email: 'mariana.costa@empresa.com',
    cargo: 'Gerente de Vendas',
    setor: 'Vendas',
    status: 'Ativo',
    dataAdmissao: '2021-03-20',
  },
  {
    id: 4,
    nome: 'Roberto Almeida',
    cpf: '444.555.666-77',
    email: 'roberto.almeida@empresa.com',
    cargo: 'Suporte Técnico',
    setor: 'Tecnologia',
    status: 'Inativo',
    dataAdmissao: '2020-11-05',
  },
  {
    id: 5,
    nome: 'Fernanda Lima',
    cpf: '555.666.777-88',
    email: 'fernanda.lima@empresa.com',
    cargo: 'Coordenadora de Marketing',
    setor: 'Marketing',
    status: 'Ativo',
    dataAdmissao: '2023-05-12',
  },
  {
    id: 6,
    nome: 'João Pedro',
    cpf: '666.777.888-99',
    email: 'joao.pedro@empresa.com',
    cargo: 'Analista Financeiro',
    setor: 'Financeiro',
    status: 'Inativo',
    dataAdmissao: '2019-07-22',
  },
]

export default function ColaboradoresTab() {
  const [setor, setSetor] = useState('todos')
  const [cargo, setCargo] = useState('todos')
  const [status, setStatus] = useState('todos')
  const { toast } = useToast()

  const filteredData = useMemo(() => {
    return mockColaboradores.filter((c) => {
      if (setor !== 'todos' && c.setor !== setor) return false
      if (cargo !== 'todos' && c.cargo !== cargo) return false
      if (status !== 'todos' && c.status !== status) return false
      return true
    })
  }, [setor, cargo, status])

  const uniqueSetores = Array.from(new Set(mockColaboradores.map((c) => c.setor)))
  const uniqueCargos = Array.from(new Set(mockColaboradores.map((c) => c.cargo)))

  const handleExportCSV = () => {
    const headers = ['Nome', 'CPF', 'Email', 'Cargo', 'Setor', 'Status', 'Data de Admissão']
    const csvContent = [
      headers.join(','),
      ...filteredData.map(
        (c) => `${c.nome},${c.cpf},${c.email},${c.cargo},${c.setor},${c.status},${c.dataAdmissao}`,
      ),
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'colaboradores.csv'
    link.click()

    toast({ title: 'Exportação Concluída', description: 'O arquivo CSV foi gerado com sucesso.' })
  }

  const handleExportPDF = () => {
    toast({ title: 'Exportação PDF', description: 'Preparando documento para impressão/PDF...' })
    setTimeout(() => window.print(), 800)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 p-4 border rounded-lg bg-card shadow-sm">
        <div className="flex flex-col gap-1.5 flex-1">
          <label className="text-sm font-medium">Setor</label>
          <Select value={setor} onValueChange={setSetor}>
            <SelectTrigger>
              <SelectValue placeholder="Todos os setores" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os setores</SelectItem>
              {uniqueSetores.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5 flex-1">
          <label className="text-sm font-medium">Cargo</label>
          <Select value={cargo} onValueChange={setCargo}>
            <SelectTrigger>
              <SelectValue placeholder="Todos os cargos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os cargos</SelectItem>
              {uniqueCargos.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5 flex-1">
          <label className="text-sm font-medium">Status</label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger>
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os status</SelectItem>
              <SelectItem value="Ativo">Ativo</SelectItem>
              <SelectItem value="Inativo">Inativo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5 justify-end">
          <Button
            variant="ghost"
            onClick={() => {
              setSetor('todos')
              setCargo('todos')
              setStatus('todos')
            }}
          >
            Limpar Filtros
          </Button>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          className="border-[#ea5543] text-[#ea5543] hover:bg-[#ea5543]/10"
          onClick={handleExportCSV}
        >
          <FileSpreadsheet className="w-4 h-4 mr-2" /> Exportar CSV
        </Button>
        <Button className="bg-[#ea5543] hover:bg-[#ee725f] text-white" onClick={handleExportPDF}>
          <FileText className="w-4 h-4 mr-2" /> Exportar PDF
        </Button>
      </div>

      <div className="border rounded-lg bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>CPF</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Setor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Data de Admissão</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length > 0 ? (
              filteredData.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.nome}</TableCell>
                  <TableCell>{c.cpf}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.cargo}</TableCell>
                  <TableCell>{c.setor}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        c.status === 'Ativo'
                          ? 'border-emerald-500 text-emerald-600 bg-emerald-50'
                          : 'border-[#ee725f] text-[#ea5543] bg-[#f9c3ad]/20'
                      }
                    >
                      {c.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{c.dataAdmissao}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Nenhum colaborador encontrado para os filtros selecionados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
