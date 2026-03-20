import { useState } from 'react'
import { Pencil, Clock } from 'lucide-react'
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
  type: 'Normal' | 'Início da Experiência' | 'Fim da Experiência'
  durationDays: number
  status: 'Ativo' | 'Inativo'
}

const mockData: Cycle[] = [
  {
    id: '1',
    name: 'Avaliação Semestral',
    type: 'Normal',
    durationDays: 180,
    status: 'Ativo',
  },
  {
    id: '2',
    name: 'Feedback de Experiência (1º Mês)',
    type: 'Início da Experiência',
    durationDays: 30,
    status: 'Ativo',
  },
  {
    id: '3',
    name: 'Avaliação Efetivação (3º Mês)',
    type: 'Fim da Experiência',
    durationDays: 90,
    status: 'Ativo',
  },
  {
    id: '4',
    name: 'Avaliação Anual',
    type: 'Normal',
    durationDays: 365,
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

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl text-[#ea5543]">Ciclos de Avaliação</CardTitle>
        <CardDescription>
          Gerencie as durações em dias e a disponibilidade dos ciclos no sistema.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0 md:px-6">
        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[600px]">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Tempo (Dias)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cycles.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-muted-foreground">{c.type}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-foreground font-medium">
                      <Clock className="w-4 h-4 text-[#ea5543]" />
                      {c.durationDays} dias
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        c.status === 'Ativo'
                          ? 'text-[#ea5543] border-[#ea5543] bg-[#f9c3ad]/20'
                          : 'text-muted-foreground bg-muted/50'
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
                      className="text-[#ea5543] hover:text-[#ee725f] hover:bg-[#f9c3ad]/20"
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
            <DialogTitle className="text-[#ea5543]">Editar Ciclo de Avaliação</DialogTitle>
            <DialogDescription>
              Ajuste a duração e a disponibilidade deste ciclo no sistema.
            </DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Nome do Ciclo</Label>
                <Input value={editing.name} disabled className="bg-muted cursor-not-allowed" />
              </div>

              <div className="space-y-2">
                <Label>Tipo</Label>
                <Input value={editing.type} disabled className="bg-muted cursor-not-allowed" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[#ea5543] font-semibold">Tempo (Dias)</Label>
                  <div className="relative">
                    <Input
                      type="number"
                      min="1"
                      value={editing.durationDays}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          durationDays: e.target.value ? Number(e.target.value) : 0,
                        })
                      }
                      className="focus-visible:ring-[#ea5543] border-[#f9c3ad] pr-12"
                    />
                    <span className="absolute right-3 top-2.5 text-muted-foreground text-sm">
                      dias
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Status do Ciclo</Label>
                  <Select
                    value={editing.status}
                    onValueChange={(v: 'Ativo' | 'Inativo') =>
                      setEditing({ ...editing, status: v })
                    }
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
