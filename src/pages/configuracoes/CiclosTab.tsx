import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

interface Cycle {
  id: string
  name: string
  type: 'Normal' | '30 dias' | '90 dias'
  startDate: string
  endDate: string
  status: 'Ativo' | 'Inativo'
}

const mockData: Cycle[] = [
  {
    id: '1',
    name: 'Avaliação Semestral H1',
    type: 'Normal',
    startDate: '2026-01-01',
    endDate: '2026-06-30',
    status: 'Ativo',
  },
  {
    id: '2',
    name: 'Feedback de Experiência (1º Mês)',
    type: '30 dias',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'Ativo',
  },
  {
    id: '3',
    name: 'Avaliação Efetivação (3º Mês)',
    type: '90 dias',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'Ativo',
  },
  {
    id: '4',
    name: 'Avaliação Semestral H2',
    type: 'Normal',
    startDate: '2026-07-01',
    endDate: '2026-12-31',
    status: 'Inativo',
  },
]

export default function CiclosTab() {
  const { toast } = useToast()
  const [cycles, setCycles] = useState<Cycle[]>(mockData)
  const [editing, setEditing] = useState<Cycle | null>(null)

  const handleSave = () => {
    if (!editing) return
    setCycles(cycles.map((c) => (c.id === editing.id ? editing : c)))
    setEditing(null)
    toast({
      title: 'Ciclo atualizado',
      description: 'As configurações do ciclo foram salvas com sucesso.',
    })
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    const [year, month, day] = dateString.split('-')
    return `${day}/${month}/${year}`
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl">Ciclos de Avaliação</CardTitle>
        <CardDescription>
          Gerencie os períodos e ative ou inative as campanhas de desempenho.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 md:px-6">
        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Data Início</TableHead>
                <TableHead>Data Fim</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cycles.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.type}</TableCell>
                  <TableCell>{formatDate(c.startDate)}</TableCell>
                  <TableCell>{formatDate(c.endDate)}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        c.status === 'Ativo'
                          ? 'text-[#ea5543] border-[#ea5543] bg-[#f9c3ad]/20'
                          : 'text-muted-foreground'
                      }
                    >
                      {c.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditing(c)}
                      className="text-[#ea5543] hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
                    >
                      <Pencil className="h-4 w-4 mr-2" /> Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Editar Ciclo de Avaliação</DialogTitle>
            <DialogDescription>
              Ajuste as datas e a disponibilidade deste ciclo no sistema.
            </DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Nome do Ciclo</Label>
                <Input value={editing.name} disabled className="bg-muted cursor-not-allowed" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Input value={editing.type} disabled className="bg-muted cursor-not-allowed" />
                </div>
                {['30 dias', '90 dias'].includes(editing.type) && (
                  <div className="space-y-2">
                    <Label className="text-[#ea5543]">Dias Após Admissão</Label>
                    <Input
                      value={editing.type === '30 dias' ? '30' : '90'}
                      disabled
                      className="bg-[#f9c3ad]/10 border-[#ee725f] text-[#ea5543] font-semibold text-center"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data Início</Label>
                  <Input
                    type="date"
                    value={editing.startDate}
                    onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                    className="focus-visible:ring-[#ea5543]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Data Fim</Label>
                  <Input
                    type="date"
                    value={editing.endDate}
                    onChange={(e) => setEditing({ ...editing, endDate: e.target.value })}
                    className="focus-visible:ring-[#ea5543]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Status do Ciclo</Label>
                <Select
                  value={editing.status}
                  onValueChange={(v: any) => setEditing({ ...editing, status: v })}
                >
                  <SelectTrigger className="focus:ring-[#ea5543]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ativo">Ativo</SelectItem>
                    <SelectItem value="Inativo">Inativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white">
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
