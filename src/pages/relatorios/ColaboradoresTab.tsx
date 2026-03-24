import { useState, useMemo, useEffect } from 'react'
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
import { FileText, FileSpreadsheet, ArrowUpDown, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase/client'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Skeleton } from '@/components/ui/skeleton'

export default function ColaboradoresTab() {
  const [loading, setLoading] = useState(true)
  const [colaboradores, setColaboradores] = useState<any[]>([])
  const [setoresList, setSetoresList] = useState<any[]>([])
  const [cargosList, setCargosList] = useState<any[]>([])

  const [setor, setSetor] = useState('todos')
  const [cargo, setCargo] = useState('todos')
  const [status, setStatus] = useState('todos')
  const [searchTermNome, setSearchTermNome] = useState('')
  const [searchTermCPF, setSearchTermCPF] = useState('')
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(
    null,
  )

  const { toast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [colabRes, setorRes, cargoRes] = await Promise.all([
          supabase.from('colaboradores').select(`
            *,
            setor:setores!colaboradores_setor_id_fkey(id, nome),
            cargo:descritivos_funcao(id, nome),
            historico_contratos(id, data_contratacao, data_desligamento)
          `),
          supabase.from('setores').select('id, nome').order('nome'),
          supabase.from('descritivos_funcao').select('id, nome').order('nome'),
        ])

        if (colabRes.data) setColaboradores(colabRes.data)
        if (setorRes.data) setSetoresList(setorRes.data)
        if (cargoRes.data) setCargosList(cargoRes.data)
      } catch (err) {
        console.error('Error fetching colaboradores data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const processedData = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]

    return colaboradores.map((c) => {
      let calcStatus = 'Inativo'
      let dataAdmissao = 'N/A'

      const contratos = Array.isArray(c.historico_contratos) ? c.historico_contratos : []

      if (contratos.length > 0) {
        const activeContract = contratos.find(
          (hc: any) => !hc.data_desligamento || hc.data_desligamento >= today,
        )
        if (activeContract) {
          calcStatus = 'Ativo'
          dataAdmissao = activeContract.data_contratacao
        } else {
          const sorted = [...contratos].sort((a, b) =>
            b.data_contratacao.localeCompare(a.data_contratacao),
          )
          dataAdmissao = sorted[0].data_contratacao
        }
      }

      const cargoObj = Array.isArray(c.cargo) ? c.cargo[0] : c.cargo
      const setorObj = Array.isArray(c.setor) ? c.setor[0] : c.setor

      return {
        id: c.id,
        nome: c.nome || '',
        cpf: c.cpf || '-',
        email: c.email || '-',
        cargo_id: c.cargo_id,
        cargo_nome: cargoObj?.nome || 'Sem Cargo',
        setor_id: c.setor_id,
        setor_nome: setorObj?.nome || 'Sem Setor',
        status: calcStatus,
        dataAdmissao,
      }
    })
  }, [colaboradores])

  const filteredData = useMemo(() => {
    return processedData.filter((c) => {
      if (setor !== 'todos' && c.setor_id !== setor) return false
      if (cargo !== 'todos' && c.cargo_id !== cargo) return false
      if (status !== 'todos' && c.status !== status) return false

      if (searchTermNome && !c.nome.toLowerCase().includes(searchTermNome.toLowerCase()))
        return false
      if (searchTermCPF && !c.cpf.includes(searchTermCPF)) return false

      return true
    })
  }, [processedData, setor, cargo, status, searchTermNome, searchTermCPF])

  const sortedData = useMemo(() => {
    const sortableItems = [...filteredData]
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aValue = ''
        let bValue = ''

        if (sortConfig.key === 'nome') {
          aValue = a.nome.toLowerCase()
          bValue = b.nome.toLowerCase()
        } else if (sortConfig.key === 'setor') {
          aValue = a.setor_nome.toLowerCase()
          bValue = b.setor_nome.toLowerCase()
        } else if (sortConfig.key === 'dataAdmissao') {
          aValue = a.dataAdmissao
          bValue = b.dataAdmissao
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1
        }
        return 0
      })
    }
    return sortableItems
  }, [filteredData, sortConfig])

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc'
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc'
    }
    setSortConfig({ key, direction })
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr === 'N/A') return 'N/A'
    try {
      return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: ptBR })
    } catch (e) {
      return dateStr
    }
  }

  const handleExportCSV = () => {
    const headers = ['Nome', 'CPF', 'Email', 'Cargo', 'Setor', 'Status', 'Data de Admissão']
    const csvContent = [
      headers.join(','),
      ...sortedData.map(
        (c) =>
          `"${c.nome}","${c.cpf}","${c.email}","${c.cargo_nome}","${c.setor_nome}","${c.status}","${formatDate(c.dataAdmissao)}"`,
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

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-10 w-full sm:w-[200px] ml-auto" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 p-4 border rounded-lg bg-card shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Setor</label>
            <Select value={setor} onValueChange={setSetor}>
              <SelectTrigger>
                <SelectValue placeholder="Todos os setores" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os setores</SelectItem>
                {setoresList.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Cargo</label>
            <Select value={cargo} onValueChange={setCargo}>
              <SelectTrigger>
                <SelectValue placeholder="Todos os cargos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os cargos</SelectItem>
                {cargosList.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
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
          <div className="flex items-end">
            <Button
              variant="ghost"
              className="w-full sm:w-auto"
              onClick={() => {
                setSetor('todos')
                setCargo('todos')
                setStatus('todos')
                setSearchTermNome('')
                setSearchTermCPF('')
              }}
            >
              Limpar Filtros
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-muted">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Busca por Nome</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome..."
                className="pl-9"
                value={searchTermNome}
                onChange={(e) => setSearchTermNome(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Busca por CPF</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por CPF..."
                className="pl-9"
                value={searchTermCPF}
                onChange={(e) => setSearchTermCPF(e.target.value)}
              />
            </div>
          </div>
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
              <TableHead
                className="cursor-pointer hover:bg-muted/80 select-none"
                onClick={() => handleSort('nome')}
              >
                <div className="flex items-center gap-2">
                  Nome
                  <ArrowUpDown
                    className={`h-3 w-3 ${sortConfig?.key === 'nome' ? 'opacity-100 text-[#ea5543]' : 'opacity-50'}`}
                  />
                </div>
              </TableHead>
              <TableHead>CPF</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/80 select-none"
                onClick={() => handleSort('setor')}
              >
                <div className="flex items-center gap-2">
                  Setor
                  <ArrowUpDown
                    className={`h-3 w-3 ${sortConfig?.key === 'setor' ? 'opacity-100 text-[#ea5543]' : 'opacity-50'}`}
                  />
                </div>
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/80 select-none"
                onClick={() => handleSort('dataAdmissao')}
              >
                <div className="flex items-center gap-2">
                  Data de Admissão
                  <ArrowUpDown
                    className={`h-3 w-3 ${sortConfig?.key === 'dataAdmissao' ? 'opacity-100 text-[#ea5543]' : 'opacity-50'}`}
                  />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.length > 0 ? (
              sortedData.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.nome}</TableCell>
                  <TableCell>{c.cpf}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.cargo_nome}</TableCell>
                  <TableCell>{c.setor_nome}</TableCell>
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
                  <TableCell>{formatDate(c.dataAdmissao)}</TableCell>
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
