import { useState, useMemo, useEffect, useCallback } from 'react'
import { Save, Loader2, ShieldCheck, Filter } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'

interface UserPermission {
  id: string
  name: string
  role: string
  status: 'Ativo' | 'Inativo'
  permissions: Record<string, boolean>
}

const FEATURES = [
  'setores',
  'colaboradores',
  'descritivos',
  'dimensoes',
  'criterios',
  'avaliacoes',
  'pdi',
  'pdc',
  'relatorios',
]

export default function PermissoesTab() {
  const { toast } = useToast()
  const [users, setUsers] = useState<UserPermission[]>([])
  const [originalUsers, setOriginalUsers] = useState<UserPermission[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const [filterRole, setFilterRole] = useState('Todos')
  const [filterStatus, setFilterStatus] = useState('Todos')

  const fetchPermissions = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data: usuariosData, error: uError } = await supabase
        .from('usuarios' as any)
        .select('*')
        .order('nome')

      if (uError) throw uError

      const { data: permsData, error: pError } = await supabase
        .from('permissoes_usuario' as any)
        .select('*')
        .is('setor_id', null)

      if (pError) throw pError

      const formattedData: UserPermission[] = (usuariosData || []).map((u: any) => {
        const userPerms = (permsData || []).filter((p: any) => p.usuario_id === u.id)

        const permissions: Record<string, boolean> = {}
        FEATURES.forEach((feat) => {
          const perm = userPerms.find((p: any) => p.funcionalidade === feat)
          permissions[feat] = perm ? perm.permissao : false
        })

        return {
          id: u.id,
          name: u.nome,
          role: u.role,
          status: u.status ? 'Ativo' : 'Inativo',
          permissions,
        }
      })

      setUsers(formattedData)
      setOriginalUsers(JSON.parse(JSON.stringify(formattedData))) // Deep copy for comparison
    } catch (error: any) {
      toast({
        title: 'Erro ao carregar',
        description: error.message || 'Não foi possível carregar as permissões.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }, [toast])

  useEffect(() => {
    fetchPermissions()
  }, [fetchPermissions])

  const handleToggle = (userId: string, feature: string, value: boolean) => {
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id === userId) {
          return {
            ...user,
            permissions: {
              ...user.permissions,
              [feature]: value,
            },
          }
        }
        return user
      }),
    )
  }

  const handleSave = async () => {
    setIsSaving(true)

    const changes: { usuario_id: string; funcionalidade: string; permissao: boolean }[] = []

    users.forEach((user) => {
      const original = originalUsers.find((ou) => ou.id === user.id)
      if (!original) return

      FEATURES.forEach((feat) => {
        if (user.permissions[feat] !== original.permissions[feat]) {
          changes.push({
            usuario_id: user.id,
            funcionalidade: feat,
            permissao: user.permissions[feat],
          })
        }
      })
    })

    if (changes.length === 0) {
      setIsSaving(false)
      toast({ title: 'Sem alterações', description: 'Nenhuma permissão foi modificada.' })
      return
    }

    try {
      // Process updates sequentially or in parallel chunks
      await Promise.all(
        changes.map((change) =>
          supabase.rpc('upsert_permissao' as any, {
            p_usuario_id: change.usuario_id,
            p_funcionalidade: change.funcionalidade,
            p_permissao: change.permissao,
          }),
        ),
      )

      toast({
        title: 'Permissões atualizadas',
        description: 'A matriz de permissões foi salva com sucesso.',
      })

      setOriginalUsers(JSON.parse(JSON.stringify(users))) // Update baseline
    } catch (error: any) {
      toast({
        title: 'Erro ao salvar',
        description: error.message || 'Ocorreu um erro ao atualizar as permissões no banco.',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchRole = filterRole === 'Todos' || u.role === filterRole
      const matchStatus = filterStatus === 'Todos' || u.status === filterStatus
      return matchRole && matchStatus
    })
  }, [users, filterRole, filterStatus])

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#f9c3ad]/30 rounded-md">
              <ShieldCheck className="h-5 w-5 text-[#ea5543]" />
            </div>
            <div>
              <CardTitle className="text-xl">Matriz de Permissões</CardTitle>
              <CardDescription>
                Controle granular de acesso às funcionalidades do sistema por usuário.
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={isSaving || isLoading}
            className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white w-full sm:w-auto hidden sm:flex"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Salvar
          </Button>
        </div>
      </CardHeader>

      <CardContent className="px-0 md:px-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 px-4 md:px-0">
          <div className="flex items-center gap-2 w-full sm:w-[200px]">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            <Select value={filterRole} onValueChange={setFilterRole} disabled={isLoading}>
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os Perfis</SelectItem>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Gestor">Gestor</SelectItem>
                <SelectItem value="RH">RH</SelectItem>
                <SelectItem value="Colaborador">Colaborador</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-[200px]">
            <Select value={filterStatus} onValueChange={setFilterStatus} disabled={isLoading}>
              <SelectTrigger className="focus:ring-[#ea5543]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os Status</SelectItem>
                <SelectItem value="Ativo">Ativos</SelectItem>
                <SelectItem value="Inativo">Inativos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[1200px]">
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[200px] sticky left-0 bg-muted/30 z-10">Usuário</TableHead>
                {FEATURES.map((feat) => (
                  <TableHead key={feat} className="text-center capitalize">
                    {feat}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={FEATURES.length + 1} className="text-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-[#ea5543] mx-auto mb-2" />
                    <p className="text-muted-foreground">Carregando permissões...</p>
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={FEATURES.length + 1}
                    className="text-center py-8 text-muted-foreground"
                  >
                    Nenhum usuário encontrado com os filtros selecionados.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-muted/30">
                    <TableCell className="sticky left-0 bg-background/95 backdrop-blur-sm z-10 border-r md:border-r-0">
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{user.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1 py-0 h-4 border-[#ea5543]/20 text-[#ea5543]"
                          >
                            {user.role}
                          </Badge>
                          <span
                            className={`text-[10px] ${user.status === 'Ativo' ? 'text-emerald-500' : 'text-muted-foreground'}`}
                          >
                            {user.status}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    {FEATURES.map((feat) => (
                      <TableCell key={feat} className="text-center">
                        <Switch
                          checked={user.permissions[feat] || false}
                          onCheckedChange={(c) => handleToggle(user.id, feat, c)}
                          className="data-[state=checked]:bg-[#ea5543]"
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="px-4 md:px-6 pt-4 pb-6 sm:hidden border-t mt-4">
        <Button
          onClick={handleSave}
          disabled={isSaving || isLoading}
          className="w-full bg-[#ea5543] hover:bg-[#ea5543]/90 text-white"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Salvar Alterações
        </Button>
      </CardFooter>
    </Card>
  )
}
