import { useState, useEffect, useMemo } from 'react'
import { Shield, Search, Loader2, Edit2, Plus, Trash2, CheckSquare } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useAuth } from '@/hooks/use-auth'

const ACCESS_LEVELS = [
  { id: 'todos', title: 'Todos os usuários', description: 'Permite visualizar todos os usuários' },
  {
    id: 'proprio',
    title: 'Apenas seu usuário',
    description: 'Permite acessar registros apenas do seu usuário',
  },
  {
    id: 'equipe',
    title: 'Sua equipe e você',
    description: 'Permite acessar tudo sobre seu usuário e seus avaliados',
  },
  {
    id: 'especificos',
    title: 'Usuários específicos',
    description: 'Permite validar os usuários cadastrados',
  },
]

const EDIT_LEVELS = [
  { id: 'visualizar', title: 'Visualizar', description: 'Apenas visualizar sem edição e criação' },
  { id: 'editar', title: 'Visualizar e editar', description: 'Permite visualizar, editar e criar' },
]

const MODULES = [
  { id: 'avaliacoes', label: 'Avaliações', type: 'level' },
  { id: 'pdi', label: 'PDI', type: 'level' },
  { id: 'pdc', label: 'PDC', type: 'level' },
  { id: 'setores', label: 'Cadastros: Setores', type: 'level' },
  { id: 'descritivos', label: 'Cadastros: Descritivos', type: 'level' },
  { id: 'colaboradores', label: 'Cadastros: Colaboradores', type: 'level' },
  { id: 'estrutura', label: 'Cadastros: Estrutura', type: 'level' },
  { id: 'dimensoes', label: 'Configurações: Dimensões de Avaliações', type: 'level' },
  { id: 'ciclos', label: 'Configurações: Ciclo de Avaliação', type: 'level' },
  { id: 'criterios', label: 'Configurações: Critérios', type: 'level' },
  { id: 'usuarios', label: 'Configurações: Usuários e Acessos', type: 'level' },
  { id: 'permissoes', label: 'Configurações: Matriz de Permissões', type: 'level' },
  { id: 'email', label: 'Configurações: E-mail', type: 'level' },
  { id: 'auditoria', label: 'Configurações: Auditoria', type: 'level' },
]

export default function PermissoesTab() {
  const { profile, permissionDetails } = useAuth()
  const isAdmin = profile?.role === 'Admin'
  const canEdit = isAdmin || permissionDetails['permissoes']?.editar

  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const [grupos, setGrupos] = useState<any[]>([])
  const [usuarios, setUsuarios] = useState<any[]>([])
  const [colaboradores, setColaboradores] = useState<any[]>([])

  const [groupDialogOpen, setGroupDialogOpen] = useState(false)
  const [deleteGroupOpen, setDeleteGroupOpen] = useState(false)
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null)

  const [userDialogOpen, setUserDialogOpen] = useState(false)
  const [editingUserId, setEditingUserId] = useState<string | null>(null)

  const [formGroup, setFormGroup] = useState({ nome: '', descricao: '' })
  const [formPerms, setFormPerms] = useState<
    Record<
      string,
      { permissao: boolean; editar: boolean; nivel_acesso: string; usuarios_especificos: string[] }
    >
  >({})

  const fetchData = async () => {
    setLoading(true)
    const [resG, resU, resC] = await Promise.all([
      supabase.from('grupos_permissao').select('*').order('nome'),
      supabase
        .from('usuarios' as any)
        .select('id, nome, email, grupo_id')
        .eq('status', true)
        .order('nome'),
      supabase.from('colaboradores').select('id, nome').eq('status', 'Ativo').order('nome'),
    ])

    if (resG.data) setGrupos(resG.data)
    if (resU.data) setUsuarios(resU.data)
    if (resC.data) setColaboradores(resC.data)

    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredGrupos = useMemo(
    () => grupos.filter((g) => g.nome.toLowerCase().includes(search.toLowerCase())),
    [grupos, search],
  )
  const filteredUsuarios = useMemo(
    () =>
      usuarios.filter(
        (u) =>
          u.nome.toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase()),
      ),
    [usuarios, search],
  )

  const openGroupDialog = async (g?: any) => {
    setFormGroup({ nome: g ? g.nome : '', descricao: g ? g.descricao : '' })
    setEditingGroupId(g ? g.id : null)

    let initialPerms: any = {}
    MODULES.forEach((m) => {
      initialPerms[m.id] = {
        permissao: false,
        editar: false,
        nivel_acesso: m.type === 'level' ? 'equipe' : '',
        usuarios_especificos: [],
      }
    })

    if (g) {
      const { data } = await supabase.from('permissoes_grupo').select('*').eq('grupo_id', g.id)
      data?.forEach((p) => {
        if (initialPerms[p.funcionalidade]) {
          initialPerms[p.funcionalidade] = {
            permissao: p.permissao,
            editar: p.editar || false,
            nivel_acesso: p.nivel_acesso || 'equipe',
            usuarios_especificos: p.usuarios_especificos || [],
          }
        }
      })
    }
    setFormPerms(initialPerms)
    setGroupDialogOpen(true)
  }

  const openUserDialog = async (u: any) => {
    setEditingUserId(u.id)

    let initialPerms: any = {}
    MODULES.forEach((m) => {
      initialPerms[m.id] = {
        permissao: false,
        editar: false,
        nivel_acesso: m.type === 'level' ? 'equipe' : '',
        usuarios_especificos: [],
      }
    })

    if (u.grupo_id) {
      const { data: gData } = await supabase
        .from('permissoes_grupo')
        .select('*')
        .eq('grupo_id', u.grupo_id)

      gData?.forEach((p) => {
        if (initialPerms[p.funcionalidade]) {
          initialPerms[p.funcionalidade] = {
            permissao: p.permissao,
            editar: p.editar || false,
            nivel_acesso: p.nivel_acesso || 'equipe',
            usuarios_especificos: p.usuarios_especificos || [],
          }
        }
      })
    }

    const { data } = await supabase
      .from('permissoes_usuario' as any)
      .select('*')
      .eq('usuario_id', u.id)
      .is('setor_id', null)

    data?.forEach((p) => {
      if (initialPerms[p.funcionalidade]) {
        initialPerms[p.funcionalidade] = {
          permissao: p.permissao,
          editar: p.editar || false,
          nivel_acesso: p.nivel_acesso || 'equipe',
          usuarios_especificos: p.usuarios_especificos || [],
        }
      }
    })
    setFormPerms(initialPerms)
    setUserDialogOpen(true)
  }

  const saveGroup = async () => {
    if (!formGroup.nome.trim())
      return toast({
        title: 'Atenção',
        description: 'O nome do grupo é obrigatório.',
        variant: 'destructive',
      })
    setSaving(true)

    try {
      let gId = editingGroupId
      if (!gId) {
        const { data, error } = await supabase
          .from('grupos_permissao')
          .insert({ nome: formGroup.nome, descricao: formGroup.descricao })
          .select()
          .single()
        if (error) throw error
        gId = data.id
      } else {
        const { error } = await supabase
          .from('grupos_permissao')
          .update({ nome: formGroup.nome, descricao: formGroup.descricao })
          .eq('id', gId)
        if (error) throw error
      }

      for (const modId of Object.keys(formPerms)) {
        const p = formPerms[modId]
        await supabase.rpc('upsert_permissao_grupo', {
          p_grupo_id: gId,
          p_funcionalidade: modId,
          p_permissao: p.permissao,
          p_nivel_acesso: p.nivel_acesso || null,
          p_usuarios_especificos: p.usuarios_especificos || [],
          p_editar: p.editar || false,
        })
      }
      toast({ title: 'Sucesso', description: 'Grupo salvo com sucesso.' })
      setGroupDialogOpen(false)
      fetchData()
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const saveUserPerms = async () => {
    setSaving(true)
    try {
      for (const modId of Object.keys(formPerms)) {
        const p = formPerms[modId]
        await supabase.rpc('upsert_permissao_avancada', {
          p_usuario_id: editingUserId,
          p_funcionalidade: modId,
          p_permissao: p.permissao,
          p_nivel_acesso: p.nivel_acesso || null,
          p_usuarios_especificos: p.usuarios_especificos || [],
          p_editar: p.editar || false,
        })
      }
      toast({ title: 'Sucesso', description: 'Permissões salvas com sucesso.' })
      setUserDialogOpen(false)
      fetchData()
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const deleteGroup = async () => {
    if (!editingGroupId) return
    setSaving(true)
    try {
      const { error } = await supabase.from('grupos_permissao').delete().eq('id', editingGroupId)
      if (error) throw error
      toast({ title: 'Removido', description: 'Grupo excluído com sucesso.' })
      setDeleteGroupOpen(false)
      fetchData()
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const renderPermEditor = () => (
    <div className="space-y-4">
      {MODULES.map((m) => (
        <div key={m.id} className="p-3 border rounded-lg bg-muted/10 space-y-3">
          <div className="flex items-center justify-between">
            <Label className="font-semibold text-foreground">{m.label}</Label>
            <Switch
              checked={formPerms[m.id]?.permissao || false}
              onCheckedChange={(c) =>
                setFormPerms((prev) => ({ ...prev, [m.id]: { ...prev[m.id], permissao: c } }))
              }
              className="data-[state=checked]:bg-[#ea5543]"
            />
          </div>
          {formPerms[m.id]?.permissao && (
            <div className="pt-2 border-t space-y-3 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Nível 1 (Ação Permitida)</Label>
                  <Select
                    value={formPerms[m.id]?.editar ? 'editar' : 'visualizar'}
                    onValueChange={(val) =>
                      setFormPerms((prev) => ({
                        ...prev,
                        [m.id]: { ...prev[m.id], editar: val === 'editar' },
                      }))
                    }
                  >
                    <SelectTrigger className="w-full h-auto min-h-9 py-2 focus:ring-[#ea5543] [&_[data-description]]:hidden">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      {EDIT_LEVELS.map((level) => (
                        <SelectItem key={level.id} value={level.id} className="py-2">
                          <div className="flex flex-col text-left items-start">
                            <span className="font-medium text-sm">{level.title}</span>
                            <span data-description className="text-xs text-muted-foreground mt-0.5">
                              {level.description}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {m.type === 'level' && (
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">
                      Nível 2 (Escopo de Dados)
                    </Label>
                    <Select
                      value={formPerms[m.id]?.nivel_acesso || 'equipe'}
                      onValueChange={(val) =>
                        setFormPerms((prev) => ({
                          ...prev,
                          [m.id]: { ...prev[m.id], nivel_acesso: val },
                        }))
                      }
                    >
                      <SelectTrigger className="w-full h-auto min-h-9 py-2 focus:ring-[#ea5543] [&_[data-description]]:hidden">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        {ACCESS_LEVELS.map((level) => (
                          <SelectItem key={level.id} value={level.id} className="py-2">
                            <div className="flex flex-col text-left items-start">
                              <span className="font-medium text-sm">{level.title}</span>
                              <span
                                data-description
                                className="text-xs text-muted-foreground mt-0.5"
                              >
                                {level.description}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {m.type === 'level' && formPerms[m.id]?.nivel_acesso === 'especificos' && (
                <div className="pt-2 animate-in fade-in">
                  <Label className="text-xs text-muted-foreground mb-1 block">
                    Selecione os usuários
                  </Label>
                  <ScrollArea className="h-32 border rounded-md p-2 bg-background">
                    {colaboradores.map((c) => (
                      <div key={c.id} className="flex items-center gap-2 mb-2">
                        <div
                          className="flex items-center justify-center w-4 h-4 rounded border cursor-pointer hover:border-primary"
                          onClick={() => {
                            setFormPerms((prev) => {
                              const cur = prev[m.id].usuarios_especificos || []
                              return {
                                ...prev,
                                [m.id]: {
                                  ...prev[m.id],
                                  usuarios_especificos: cur.includes(c.id)
                                    ? cur.filter((x) => x !== c.id)
                                    : [...cur, c.id],
                                },
                              }
                            })
                          }}
                        >
                          {formPerms[m.id]?.usuarios_especificos?.includes(c.id) && (
                            <CheckSquare className="w-4 h-4 text-primary" />
                          )}
                        </div>
                        <Label
                          className="text-sm cursor-pointer"
                          onClick={() => {
                            setFormPerms((prev) => {
                              const cur = prev[m.id].usuarios_especificos || []
                              return {
                                ...prev,
                                [m.id]: {
                                  ...prev[m.id],
                                  usuarios_especificos: cur.includes(c.id)
                                    ? cur.filter((x) => x !== c.id)
                                    : [...cur, c.id],
                                },
                              }
                            })
                          }}
                        >
                          {c.nome}
                        </Label>
                      </div>
                    ))}
                  </ScrollArea>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[#f9c3ad]/30 rounded-md">
            <Shield className="h-5 w-5 text-[#ea5543]" />
          </div>
          <div>
            <CardTitle className="text-xl">Matriz de Permissões</CardTitle>
            <CardDescription>
              Configure o acesso através de grupos ou defina exceções por usuário.
            </CardDescription>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-[250px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 focus-visible:ring-[#ea5543]"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-0 md:px-6">
        <Tabs defaultValue="grupos" className="w-full">
          <TabsList className="mx-4 md:mx-0 mb-4 bg-muted/50 p-1">
            <TabsTrigger value="grupos" className="data-[state=active]:text-[#ea5543]">
              Grupos
            </TabsTrigger>
            <TabsTrigger value="usuarios" className="data-[state=active]:text-[#ea5543]">
              Usuários
            </TabsTrigger>
          </TabsList>

          <TabsContent value="grupos" className="mt-0">
            <div className="px-4 md:px-0 mb-4 flex justify-end">
              {canEdit && (
                <Button
                  onClick={() => openGroupDialog()}
                  className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
                >
                  <Plus className="w-4 h-4 mr-2" /> Novo Grupo
                </Button>
              )}
            </div>
            <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
              <Table className="min-w-[500px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome do Grupo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-[#ea5543] mx-auto" />
                      </TableCell>
                    </TableRow>
                  ) : filteredGrupos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                        Nenhum grupo encontrado.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredGrupos.map((g) => (
                      <TableRow key={g.id}>
                        <TableCell className="font-medium">{g.nome}</TableCell>
                        <TableCell className="text-muted-foreground">{g.descricao}</TableCell>
                        <TableCell className="text-right">
                          {canEdit && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openGroupDialog(g)}
                                className="text-muted-foreground hover:text-[#ea5543]"
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditingGroupId(g.id)
                                  setDeleteGroupOpen(true)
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
          </TabsContent>

          <TabsContent value="usuarios" className="mt-0">
            <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
              <Table className="min-w-[600px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Grupo Atual</TableHead>
                    <TableHead className="text-right">Permissões (Exceções)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-[#ea5543] mx-auto" />
                      </TableCell>
                    </TableRow>
                  ) : filteredUsuarios.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                        Nenhum usuário encontrado.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsuarios.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">
                          <div>{u.nome}</div>
                          <div className="text-xs text-muted-foreground font-normal">{u.email}</div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {grupos.find((g) => g.id === u.grupo_id)?.nome || '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          {canEdit && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openUserDialog(u)}
                              className="text-muted-foreground hover:text-[#ea5543]"
                            >
                              <Edit2 className="h-3 w-3 mr-2" /> Editar Permissões
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>

      <Dialog open={groupDialogOpen} onOpenChange={setGroupDialogOpen}>
        <DialogContent className="sm:max-w-[550px] max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="p-6 pb-4 border-b shrink-0">
            <DialogTitle>{editingGroupId ? 'Editar Grupo' : 'Novo Grupo'}</DialogTitle>
          </DialogHeader>
          <div className="p-6 py-4 flex-1 overflow-y-auto space-y-4">
            <div className="space-y-2">
              <Label>
                Nome do Grupo <span className="text-destructive">*</span>
              </Label>
              <Input
                value={formGroup.nome}
                onChange={(e) => setFormGroup({ ...formGroup, nome: e.target.value })}
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Input
                value={formGroup.descricao}
                onChange={(e) => setFormGroup({ ...formGroup, descricao: e.target.value })}
                className="focus-visible:ring-[#ea5543]"
              />
            </div>
            <div className="pt-2 border-t">
              <Label className="text-base font-semibold mb-2 block">Permissões do Grupo</Label>
              {renderPermEditor()}
            </div>
          </div>
          <DialogFooter className="p-6 pt-4 border-t bg-muted/10 shrink-0">
            <Button variant="outline" onClick={() => setGroupDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={saveGroup}
              disabled={saving}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
        <DialogContent className="sm:max-w-[550px] max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="p-6 pb-4 border-b shrink-0">
            <DialogTitle>Permissões Exclusivas do Usuário</DialogTitle>
            <DialogDescription>
              Estas permissões sobressaem as permissões do grupo do usuário.
            </DialogDescription>
          </DialogHeader>
          <div className="p-6 py-4 flex-1 overflow-y-auto space-y-4">{renderPermEditor()}</div>
          <DialogFooter className="p-6 pt-4 border-t bg-muted/10 shrink-0">
            <Button variant="outline" onClick={() => setUserDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={saveUserPerms}
              disabled={saving}
              className="bg-[#ea5543] hover:bg-[#ee725f] text-white"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteGroupOpen} onOpenChange={setDeleteGroupOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Grupo?</AlertDialogTitle>
            <AlertDialogDescription>
              Os usuários deste grupo perderão as permissões associadas a ele. Esta ação não pode
              ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteGroup}
              disabled={saving}
              className="bg-destructive text-destructive-foreground"
            >
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
