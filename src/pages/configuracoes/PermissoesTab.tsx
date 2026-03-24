import { useState } from 'react'
import { Lock, Save, Loader2, ShieldAlert } from 'lucide-react'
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
import { useToast } from '@/hooks/use-toast'
import { Badge } from '@/components/ui/badge'

type Role = 'Admin' | 'Gestor' | 'RH' | 'Colaborador'
type Feature = string

interface PermissionRow {
  feature: Feature
  roles: Record<Role, boolean>
}

const initialPermissions: PermissionRow[] = [
  { feature: 'Cadastros', roles: { Admin: true, Gestor: false, RH: true, Colaborador: false } },
  { feature: 'Setores', roles: { Admin: true, Gestor: true, RH: true, Colaborador: false } },
  { feature: 'Colaboradores', roles: { Admin: true, Gestor: true, RH: true, Colaborador: false } },
  {
    feature: 'Descritivos de Função',
    roles: { Admin: true, Gestor: true, RH: true, Colaborador: true },
  },
  {
    feature: 'Dimensões de Avaliação',
    roles: { Admin: true, Gestor: false, RH: true, Colaborador: false },
  },
  {
    feature: 'Critérios de Avaliação',
    roles: { Admin: true, Gestor: true, RH: true, Colaborador: false },
  },
  { feature: 'Avaliações', roles: { Admin: true, Gestor: true, RH: true, Colaborador: true } },
  { feature: 'PDI', roles: { Admin: true, Gestor: true, RH: true, Colaborador: true } },
  { feature: 'PDC', roles: { Admin: true, Gestor: true, RH: true, Colaborador: true } },
  { feature: 'Relatórios', roles: { Admin: true, Gestor: true, RH: true, Colaborador: false } },
  { feature: 'Usuários', roles: { Admin: true, Gestor: false, RH: false, Colaborador: false } },
  { feature: 'Permissões', roles: { Admin: true, Gestor: false, RH: false, Colaborador: false } },
]

export default function PermissoesTab() {
  const { toast } = useToast()
  const [permissions, setPermissions] = useState<PermissionRow[]>(initialPermissions)
  const [isSaving, setIsSaving] = useState(false)

  const handleToggle = (featureIndex: number, role: Role, value: boolean) => {
    const newPermissions = [...permissions]
    newPermissions[featureIndex].roles[role] = value
    setPermissions(newPermissions)
  }

  const handleSave = async () => {
    setIsSaving(true)
    // Simulate API request
    await new Promise((resolve) => setTimeout(resolve, 800))
    setIsSaving(false)

    toast({
      title: 'Permissões atualizadas',
      description: 'A matriz de controle de acesso foi salva com sucesso.',
    })
  }

  return (
    <Card className="animate-fade-in border-none shadow-none md:border md:shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#f9c3ad]/30 rounded-md">
              <Lock className="h-5 w-5 text-[#ea5543]" />
            </div>
            <div>
              <CardTitle className="text-xl">Matriz de Permissões</CardTitle>
              <CardDescription>
                Controle granular de acesso às funcionalidades do sistema por perfil.
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[#ea5543] hover:bg-[#ea5543]/90 text-white hidden sm:flex"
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
      <CardContent className="px-0 md:px-6">
        <div className="rounded-md border mx-4 md:mx-0 overflow-x-auto">
          <Table className="min-w-[700px]">
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[30%]">Funcionalidade</TableHead>
                <TableHead className="text-center w-[17.5%]">
                  <Badge
                    variant="outline"
                    className="bg-[#ea5543]/10 text-[#ea5543] border-[#ea5543]/20"
                  >
                    <ShieldAlert className="w-3 h-3 mr-1" /> Admin
                  </Badge>
                </TableHead>
                <TableHead className="text-center w-[17.5%]">
                  <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                    Gestor
                  </Badge>
                </TableHead>
                <TableHead className="text-center w-[17.5%]">
                  <Badge
                    variant="outline"
                    className="bg-[#ee725f]/10 text-[#ee725f] border-[#ee725f]/20"
                  >
                    RH
                  </Badge>
                </TableHead>
                <TableHead className="text-center w-[17.5%]">
                  <Badge
                    variant="outline"
                    className="bg-secondary text-secondary-foreground border-transparent"
                  >
                    Colaborador
                  </Badge>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {permissions.map((row, idx) => (
                <TableRow key={row.feature} className="hover:bg-muted/30">
                  <TableCell className="font-medium text-foreground">{row.feature}</TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={row.roles.Admin}
                      onCheckedChange={(checked) => handleToggle(idx, 'Admin', checked)}
                      className="data-[state=checked]:bg-[#ea5543]"
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={row.roles.Gestor}
                      onCheckedChange={(checked) => handleToggle(idx, 'Gestor', checked)}
                      className="data-[state=checked]:bg-[#ea5543]"
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={row.roles.RH}
                      onCheckedChange={(checked) => handleToggle(idx, 'RH', checked)}
                      className="data-[state=checked]:bg-[#ea5543]"
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={row.roles.Colaborador}
                      onCheckedChange={(checked) => handleToggle(idx, 'Colaborador', checked)}
                      className="data-[state=checked]:bg-[#ea5543]"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="px-4 md:px-6 pt-4 pb-6 sm:hidden border-t mt-4">
        <Button
          onClick={handleSave}
          disabled={isSaving}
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
