import { useState } from 'react'
import { Plus, Pencil, Trash2, ShieldAlert, KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

interface Usuario {
  id: string
  nome: string
  email: string
  role: 'Admin' | 'Gestor' | 'RH' | 'Colaborador'
  status: boolean
}

const initialMockData: Usuario[] = [
  { id: '1', nome: 'Ana Souza', email: 'ana.souza@empresa.com', role: 'Admin', status: true },
  {
    id: '2',
    nome: 'Carlos Eduardo',
    email: 'carlos.eduardo@empresa.com',
    role: 'Gestor',
    status: true,
  },
  { id: '3', nome: 'Mariana Costa', email: 'mariana.costa@empresa.com', role: 'RH', status: true },
  {
    id: '4',
    nome: 'Roberto Almeida',
    email: 'roberto.almeida@empresa.com',
    role: 'Colaborador',
    status: false,
  },
]

export default function UsuariosTab() {
  const { toast } = useToast()
  const [usuarios, setUsuarios] = useState<Usuario[]>(initialMockData)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteOpen, setDeleteDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [formData, setFormData] = useState<Omit<Usuario, 'id'>>({
    nome: '',
    email: '',
    role: 'Colaborador',
    status: true,
  })

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'bg-[#ea5543]/10 text-[#ea5543] border-[#ea5543]/20'
      case 'RH':
        return 'bg-[#ee725f]/10 text-[#ee725f] border-[#ee725f]/20'
      case 'Gestor':
        return 'bg-blue-100 text-blue-700 border-blue-200'
      default:
        return 'bg-secondary text-secondary-foreground border-transparent'
    }
  }

  const handleEdit = (u: Usuario) => {
    setFormData({
      nome: u.nome,
      email: u.email,
      role: u.role,
      status: u.status,
    })
    setEditingId(u.id)
    setDialogOpen(true)
  }

  const handleNew = () => {
    setFormData({ nome: '', email: '', role: 'Colaborador', status: true })
    setEditingId(null)
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.nome.trim() || !formData.email.trim()) {
      return toast({
        title: 'Campos Obrigatórios',
        description: 'Preencha o nome e o email.',
        variant: 'destructive',
      })
    }

    if (editingId) {
      setUsuarios((prev) =>
        prev.map((u) => (u.id === editingId ? { ...formData, id: editingId } : u)),
      )
      toast({ title: 'Sucesso', description: 'Usuário atualizado com sucesso.' })
    } else {
      const newId = Math.random().toString(36).substr(2, 9)
      setUsuarios((prev) => [...prev, { ...formData, id: newId }])
      toast({ title: 'Sucesso', description: 'Novo usuário adicionado.' })
    }
    setDialogOpen(false)
  }

  const handleDelete = () => {
    if (deletingId) {
      setUsuarios((prev) => prev.filter((u) => u.id !== deletingId))
      toast({ title: 'Removido', description: 'O usuário foi removido.' })
    }
    setDeleteDialogOpen(false)
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[#f9c3ad]/30 rounded-md">
            <KeyRound className="h-5 w-5 text-[#ea5543]" />
          </div>
          <div>
            <CardTitle className="text-xl">Usuários e Acessos</CardTitle>
            <CardDescription>
              Gerencie quem tem acesso ao sistema e suas permissões.
            </CardDescription>
          </div>
        </div>
        <Button
          onClick={handleNew}
          className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 mr-2" /> Novo Usuário
        </Button>
      </CardHeader>
      <CardContent className="px-0 md:px-6">
        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usuarios.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                usuarios.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.nome}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getRoleBadgeColor(u.role)}>
                        {u.role === 'Admin' && <ShieldAlert className="w-3 h-3 mr-1" />}
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          u.status
                            ? 'text-emerald-600 border-emerald-200 bg-emerald-50'
                            : 'text-muted-foreground'
                        }
                      >
                        {u.status ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(u)}
                        className="text-muted-foreground hover:text-[#ea5543]"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setDeletingId(u.id)
                          setDeleteDialogOpen(true)
                        }}
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Editar Usuário' : 'Novo Usuário'}</DialogTitle>
            <DialogDescription>Configure as informações e nível de acesso.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Nome Completo</Label>
              <Input
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: João Silva"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="joao@empresa.com"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>Função (Role)</Label>
              <Select
                value={formData.role}
                onValueChange={(v: any) => setFormData({ ...formData, role: v })}
              >
                <SelectTrigger className="focus:ring-[#ea5543]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Gestor">Gestor</SelectItem>
                  <SelectItem value="RH">RH</SelectItem>
                  <SelectItem value="Colaborador">Colaborador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
              <div className="space-y-0.5">
                <Label>Status de Acesso</Label>
                <p className="text-sm text-muted-foreground">
                  {formData.status ? 'Usuário ativo (pode logar)' : 'Usuário bloqueado'}
                </p>
              </div>
              <Switch
                checked={formData.status}
                onCheckedChange={(c) => setFormData({ ...formData, status: c })}
                className="data-[state=checked]:bg-[#ea5543]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white">
              {editingId ? 'Salvar' : 'Adicionar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação removerá o acesso do usuário ao sistema. Não poderá ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
