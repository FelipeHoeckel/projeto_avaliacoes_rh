import { useState, useEffect, useMemo } from 'react'
import { Shield, Search, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'

interface Usuario {
  id: string
  nome: string
  email: string
}

interface Permissao {
  usuario_id: string
  funcionalidade: string
  permissao: boolean
}

const FEATURES = [
  { id: 'avaliacoes', label: 'Avaliações' },
  { id: 'pdi', label: 'PDI' },
  { id: 'pdc', label: 'PDC' },
  { id: 'colaboradores', label: 'Colaboradores' },
  { id: 'setores', label: 'Setores' },
  { id: 'descritivos', label: 'Descritivos' },
  { id: 'dimensoes', label: 'Dimensões' },
  { id: 'criterios', label: 'Critérios' },
]

export default function PermissoesTab() {
  const { toast } = useToast()
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [permissoes, setPermissoes] = useState<Permissao[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const fetchData = async () => {
    setLoading(true)
    const [resUsuarios, resPermissoes] = await Promise.all([
      supabase
        .from('usuarios' as any)
        .select('id, nome, email')
        .eq('status', true)
        .order('nome'),
      supabase
        .from('permissoes_usuario' as any)
        .select('usuario_id, funcionalidade, permissao')
        .is('setor_id', null),
    ])

    if (resUsuarios.data) setUsuarios(resUsuarios.data)
    if (resPermissoes.data) setPermissoes(resPermissoes.data)
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filteredUsuarios = useMemo(() => {
    return usuarios.filter(
      (u) =>
        u.nome.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()),
    )
  }, [usuarios, search])

  const handleTogglePermission = async (
    usuarioId: string,
    funcionalidade: string,
    currentValue: boolean,
  ) => {
    const newValue = !currentValue

    setPermissoes((prev) => {
      const existing = prev.find(
        (p) => p.usuario_id === usuarioId && p.funcionalidade === funcionalidade,
      )
      if (existing) {
        return prev.map((p) => (p === existing ? { ...p, permissao: newValue } : p))
      }
      return [...prev, { usuario_id: usuarioId, funcionalidade, permissao: newValue }]
    })

    try {
      const { error } = await supabase.rpc('upsert_permissao', {
        p_usuario_id: usuarioId,
        p_funcionalidade: funcionalidade,
        p_permissao: newValue,
      })
      if (error) throw error
    } catch (err: any) {
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar a permissão.',
        variant: 'destructive',
      })
      fetchData()
    }
  }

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
              Configure o acesso dos usuários a cada funcionalidade do sistema.
            </CardDescription>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-[250px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar usuário..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 focus-visible:ring-[#ea5543]"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-0 md:px-6">
        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[250px] sticky left-0 bg-background z-10">
                  Usuário
                </TableHead>
                {FEATURES.map((f) => (
                  <TableHead key={f.id} className="text-center whitespace-nowrap px-4">
                    {f.label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={FEATURES.length + 1} className="text-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-[#ea5543] mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filteredUsuarios.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={FEATURES.length + 1}
                    className="text-center py-8 text-muted-foreground"
                  >
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsuarios.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium sticky left-0 bg-background shadow-[1px_0_0_0_#e5e7eb] dark:shadow-[1px_0_0_0_#1f2937] z-10">
                      <div>{u.nome}</div>
                      <div className="text-xs text-muted-foreground font-normal">{u.email}</div>
                    </TableCell>
                    {FEATURES.map((f) => {
                      const perm = permissoes.find(
                        (p) => p.usuario_id === u.id && p.funcionalidade === f.id,
                      )
                      const isGranted = perm ? perm.permissao : false

                      return (
                        <TableCell key={f.id} className="text-center">
                          <Switch
                            checked={isGranted}
                            onCheckedChange={() => handleTogglePermission(u.id, f.id, isGranted)}
                            className="data-[state=checked]:bg-[#ea5543] mx-auto"
                          />
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
