import { useState, useEffect, useMemo } from 'react'
import { Pencil, Trash2, KeyRound, Search, Loader2, Mail } from 'lucide-react'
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/use-auth'

interface Usuario {
  id: string
  nome: string
  email: string
  status: boolean
  grupo_id?: string | null
  created_at?: string
}

export default function UsuariosTab() {
  const { profile, permissionDetails } = useAuth()
  const isAdmin = profile?.role === 'Admin'
  const canEdit = isAdmin || permissionDetails['usuarios']?.editar

  const { toast } = useToast()
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [grupos, setGrupos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteOpen, setDeleteDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    status: true,
    grupo_id: '' as string | null,
    novaSenha: '',
    confirmarSenha: '',
  })

  const fetchUsuarios = async () => {
    setLoading(true)
    const [resUsuarios, resGrupos] = await Promise.all([
      supabase
        .from('usuarios' as any)
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('grupos_permissao' as any)
        .select('id, nome')
        .order('nome'),
    ])
    if (resUsuarios.data) setUsuarios(resUsuarios.data as Usuario[])
    if (resGrupos.data) setGrupos(resGrupos.data)
    setLoading(false)
  }

  useEffect(() => {
    fetchUsuarios()
    const sub = supabase
      .channel('usuarios_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'usuarios' }, fetchUsuarios)
      .subscribe()
    return () => {
      sub.unsubscribe()
    }
  }, [])

  const filteredUsuarios = useMemo(() => {
    return usuarios.filter(
      (u) =>
        u.nome.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()),
    )
  }, [usuarios, search])

  const handleEdit = (u: Usuario) => {
    setFormData({
      nome: u.nome,
      email: u.email,
      status: u.status,
      grupo_id: u.grupo_id || '',
      novaSenha: '',
      confirmarSenha: '',
    })
    setEditingId(u.id)
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.nome.trim()) {
      return toast({
        title: 'Campo Inválido',
        description: 'O nome não pode estar vazio.',
        variant: 'destructive',
      })
    }

    if (formData.novaSenha) {
      if (formData.novaSenha !== formData.confirmarSenha) {
        return toast({
          title: 'Senhas Diferentes',
          description: 'As senhas informadas não conferem.',
          variant: 'destructive',
        })
      }
      if (formData.novaSenha.length < 6) {
        return toast({
          title: 'Senha Curta',
          description: 'A senha deve ter pelo menos 6 caracteres.',
          variant: 'destructive',
        })
      }
    }

    setSaving(true)
    try {
      if (editingId) {
        const { error } = await supabase
          .from('usuarios' as any)
          .update({
            nome: formData.nome,
            status: formData.status,
            grupo_id: formData.grupo_id || null,
          })
          .eq('id', editingId)
        if (error) throw error

        if (formData.novaSenha) {
          const { data, error: passError } = await supabase.functions.invoke('manage-users', {
            body: { action: 'updateUserPassword', id: editingId, password: formData.novaSenha },
          })
          let errorMsg = data?.error
          if (passError) {
            errorMsg = passError.message
            try {
              const context = (passError as any).context
              if (context && typeof context.json === 'function') {
                const clonedResponse = context.clone()
                const errData = await clonedResponse.json()
                if (errData?.error) errorMsg = errData.error
              }
            } catch (e) {
              // ignore
            }
          }
          if (errorMsg) throw new Error(errorMsg)
        }

        toast({ title: 'Sucesso', description: 'Usuário atualizado com sucesso.' })
      }
      setDialogOpen(false)
      fetchUsuarios()
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingId) return
    setSaving(true)
    try {
      const { data, error } = await supabase.functions.invoke('manage-users', {
        body: { action: 'deleteUser', id: deletingId },
      })
      let errorMsg = data?.error
      if (error) {
        errorMsg = error.message
        try {
          const context = (error as any).context
          if (context && typeof context.json === 'function') {
            const clonedResponse = context.clone()
            const errData = await clonedResponse.json()
            if (errData?.error) errorMsg = errData.error
          }
        } catch (e) {
          // ignore
        }
      }
      if (errorMsg) throw new Error(errorMsg)
      toast({ title: 'Removido', description: 'O usuário foi removido do sistema.' })
      setDeleteDialogOpen(false)
      fetchUsuarios()
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleResetPassword = async (email: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('manage-users', {
        body: { action: 'resetPassword', email },
      })
      let errorMsg = data?.error
      if (error) {
        errorMsg = error.message
        try {
          const context = (error as any).context
          if (context && typeof context.json === 'function') {
            const clonedResponse = context.clone()
            const errData = await clonedResponse.json()
            if (errData?.error) errorMsg = errData.error
          }
        } catch (e) {
          // ignore
        }
      }
      if (errorMsg) throw new Error(errorMsg)
      toast({
        title: 'E-mail Enviado',
        description: 'O e-mail de redefinição de senha foi enviado.',
      })
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' })
    }
  }

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('usuarios' as any)
        .update({ status: !currentStatus })
        .eq('id', id)
      if (error) throw error
      toast({ title: 'Status Atualizado', description: 'O status do usuário foi alterado.' })
      fetchUsuarios()
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' })
    }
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
              Gerencie quem tem acesso ao sistema (os convites são feitos na aba de Colaboradores).
            </CardDescription>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-[250px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 focus-visible:ring-[#ea5543]"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-0 md:px-6">
        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Grupo</TableHead>
                <TableHead>Status de Acesso</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-[#ea5543] mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filteredUsuarios.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsuarios.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.nome}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {grupos.find((g) => g.id === u.grupo_id)?.nome || '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={u.status}
                          onCheckedChange={() => handleToggleStatus(u.id, u.status)}
                          className="data-[state=checked]:bg-[#ea5543]"
                          disabled={!canEdit}
                        />
                        <span className="text-sm text-muted-foreground">
                          {u.status ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {canEdit && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Enviar E-mail de Redefinição de Senha"
                            onClick={() => handleResetPassword(u.email)}
                            className="text-muted-foreground hover:text-blue-600"
                          >
                            <Mail className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Editar"
                            onClick={() => handleEdit(u)}
                            className="text-muted-foreground hover:text-[#ea5543]"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Remover"
                            onClick={() => {
                              setDeletingId(u.id)
                              setDeleteDialogOpen(true)
                            }}
                            className="text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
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
            <DialogTitle>Editar Usuário</DialogTitle>
            <DialogDescription>Configure as informações de acesso do usuário.</DialogDescription>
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
                disabled={true}
                className="focus-visible:ring-[#ea5543] bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label>Grupo de Permissão</Label>
              <Select
                value={formData.grupo_id || 'none'}
                onValueChange={(v) => setFormData({ ...formData, grupo_id: v === 'none' ? '' : v })}
              >
                <SelectTrigger className="focus-visible:ring-[#ea5543]">
                  <SelectValue placeholder="Nenhum" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum</SelectItem>
                  {grupos.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Nova Senha (opcional)</Label>
              <Input
                type="password"
                value={formData.novaSenha}
                onChange={(e) => setFormData({ ...formData, novaSenha: e.target.value })}
                placeholder="Deixe em branco para não alterar"
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            {formData.novaSenha && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                <Label>Confirmar Nova Senha</Label>
                <Input
                  type="password"
                  value={formData.confirmarSenha}
                  onChange={(e) => setFormData({ ...formData, confirmarSenha: e.target.value })}
                  placeholder="Confirme a nova senha"
                  className="focus-visible:ring-[#ea5543]"
                />
              </div>
            )}
            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20 mt-2">
              <div className="space-y-0.5">
                <Label>Status de Acesso</Label>
                <p className="text-sm text-muted-foreground">
                  {formData.status ? 'Usuário ativo' : 'Usuário bloqueado'}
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
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação removerá o acesso do usuário ao sistema e não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={saving}
              className="bg-destructive text-destructive-foreground"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
