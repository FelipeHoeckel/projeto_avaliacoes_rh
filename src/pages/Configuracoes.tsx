import { Bell, Shield, User, Mail, Save } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'

export default function Configuracoes() {
  const { toast } = useToast()

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    toast({
      title: 'Configurações salvas',
      description: 'Suas preferências foram atualizadas com sucesso.',
    })
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Configurações</h2>
        <p className="text-muted-foreground">
          Gerencie suas informações de perfil e preferências de sistema.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-2">
          <Button variant="ghost" className="w-full justify-start bg-muted font-medium">
            <User className="mr-2 h-4 w-4" /> Perfil Público
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground"
          >
            <Bell className="mr-2 h-4 w-4" /> Notificações
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-foreground"
          >
            <Shield className="mr-2 h-4 w-4" /> Segurança
          </Button>
        </div>

        <div className="md:col-span-3 space-y-6">
          <form onSubmit={handleSave}>
            <Card>
              <CardHeader>
                <CardTitle>Informações do Perfil</CardTitle>
                <CardDescription>
                  Atualize os dados que os outros colaboradores podem ver.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <Avatar className="h-20 w-20 border-2 border-muted">
                    <AvatarImage src="https://img.usecurling.com/ppl/thumbnail?gender=female&seed=23" />
                    <AvatarFallback>AS</AvatarFallback>
                  </Avatar>
                  <Button type="button" variant="outline" size="sm">
                    Alterar Foto
                  </Button>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input
                      id="name"
                      defaultValue="Ana Souza"
                      className="focus-visible:ring-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        defaultValue="ana.souza@empresa.com"
                        disabled
                        className="pl-9 bg-muted/50"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Cargo</Label>
                    <Input
                      id="role"
                      defaultValue="RH Manager"
                      className="focus-visible:ring-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dept">Departamento</Label>
                    <Input
                      id="dept"
                      defaultValue="Recursos Humanos"
                      className="focus-visible:ring-primary"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Preferências do Sistema</CardTitle>
                <CardDescription>
                  Configure como você recebe alertas e atualizações.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between space-x-2 border rounded-lg p-4">
                  <div className="flex flex-col space-y-1">
                    <Label className="text-base">Notificações por Email</Label>
                    <span className="text-sm text-muted-foreground">
                      Receba resumos diários de PDI e Avaliações.
                    </span>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between space-x-2 border rounded-lg p-4">
                  <div className="flex flex-col space-y-1">
                    <Label className="text-base">Alertas no Navegador</Label>
                    <span className="text-sm text-muted-foreground">
                      Notificações push quando houver ações pendentes.
                    </span>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
              <CardFooter className="bg-muted/30 pt-6">
                <Button type="submit" className="ml-auto gap-2">
                  <Save className="h-4 w-4" /> Salvar Alterações
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>
      </div>
    </div>
  )
}
