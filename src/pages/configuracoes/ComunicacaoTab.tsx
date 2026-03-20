import { useState } from 'react'
import { Server, Shield, MapPin, Save, MailCheck, Loader2 } from 'lucide-react'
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
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'

export default function ComunicacaoTab() {
  const { toast } = useToast()
  const [isTesting, setIsTesting] = useState(false)

  const [smtp, setSmtp] = useState({
    email: 'no-reply@empresa.com.br',
    password: '****************',
    server: 'smtp.office365.com',
    port: '587',
    tls: true,
  })

  const [address, setAddress] = useState({
    rua: 'Av. Paulista',
    numero: '1000',
    complemento: 'Andar 15',
    cep: '01310-100',
    cidade: 'São Paulo',
    estado: 'SP',
    pais: 'Brasil',
    telefone: '+55 11 3000-0000',
    emailRh: 'rh@empresa.com.br',
  })

  const handleTestConnection = async () => {
    setIsTesting(true)
    // Simulate network request
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsTesting(false)

    if (smtp.server && smtp.email) {
      toast({
        title: 'Conexão bem-sucedida',
        description: 'O sistema conseguiu se comunicar com o servidor SMTP.',
        className: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      })
    } else {
      toast({
        title: 'Falha na conexão',
        description: 'Verifique as credenciais e o endereço do servidor.',
        variant: 'destructive',
      })
    }
  }

  const handleSaveSmtp = (e: React.FormEvent) => {
    e.preventDefault()
    toast({
      title: 'Configurações SMTP salvas',
      description: 'As credenciais de envio de email foram atualizadas.',
    })
  }

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault()
    toast({
      title: 'Endereço RH salvo',
      description: 'As informações de contato do departamento foram atualizadas.',
    })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <form onSubmit={handleSaveSmtp}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#f9c3ad]/30 rounded-md">
                <Server className="h-5 w-5 text-[#ea5543]" />
              </div>
              <div>
                <CardTitle>Configuração SMTP (Office 365)</CardTitle>
                <CardDescription>
                  Parâmetros para envio de notificações transacionais pelo sistema.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="smtp-email">Email da Conta</Label>
                <Input
                  id="smtp-email"
                  type="email"
                  value={smtp.email}
                  onChange={(e) => setSmtp({ ...smtp, email: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-password">Senha ou App Token</Label>
                <Input
                  id="smtp-password"
                  type="password"
                  value={smtp.password}
                  onChange={(e) => setSmtp({ ...smtp, password: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-server">Servidor SMTP</Label>
                <Input
                  id="smtp-server"
                  value={smtp.server}
                  onChange={(e) => setSmtp({ ...smtp, server: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-port">Porta</Label>
                <Input
                  id="smtp-port"
                  type="number"
                  value={smtp.port}
                  onChange={(e) => setSmtp({ ...smtp, port: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <div className="space-y-0.5">
                  <Label>Requer conexão segura (TLS/SSL)</Label>
                  <p className="text-sm text-muted-foreground">
                    Criptografa a comunicação com o servidor de email.
                  </p>
                </div>
              </div>
              <Switch
                checked={smtp.tls}
                onCheckedChange={(checked) => setSmtp({ ...smtp, tls: checked })}
                className="data-[state=checked]:bg-[#ea5543]"
              />
            </div>
          </CardContent>
          <CardFooter className="bg-muted/30 pt-6 flex flex-col sm:flex-row justify-between gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleTestConnection}
              disabled={isTesting}
              className="w-full sm:w-auto text-[#ea5543] border-[#ea5543]/30 hover:bg-[#f9c3ad]/20"
            >
              {isTesting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <MailCheck className="h-4 w-4 mr-2" />
              )}
              Testar Conexão
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto bg-[#ea5543] hover:bg-[#ea5543]/90 text-white"
            >
              <Save className="h-4 w-4 mr-2" /> Salvar Configurações
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <form onSubmit={handleSaveAddress}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#f9c3ad]/30 rounded-md">
                <MapPin className="h-5 w-5 text-[#ea5543]" />
              </div>
              <div>
                <CardTitle>Endereço e Contato do RH</CardTitle>
                <CardDescription>
                  Informações institucionais exibidas aos colaboradores.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <div className="space-y-2 md:col-span-4">
                <Label>Rua/Logradouro</Label>
                <Input
                  value={address.rua}
                  onChange={(e) => setAddress({ ...address, rua: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Número</Label>
                <Input
                  value={address.numero}
                  onChange={(e) => setAddress({ ...address, numero: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
              <div className="space-y-2 md:col-span-3">
                <Label>Complemento</Label>
                <Input
                  value={address.complemento}
                  onChange={(e) => setAddress({ ...address, complemento: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                />
              </div>
              <div className="space-y-2 md:col-span-3">
                <Label>CEP</Label>
                <Input
                  value={address.cep}
                  onChange={(e) => setAddress({ ...address, cep: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Cidade</Label>
                <Input
                  value={address.cidade}
                  onChange={(e) => setAddress({ ...address, cidade: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Estado</Label>
                <Input
                  value={address.estado}
                  onChange={(e) => setAddress({ ...address, estado: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>País</Label>
                <Input
                  value={address.pais}
                  onChange={(e) => setAddress({ ...address, pais: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
            </div>

            <Separator className="my-4" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Telefone Institucional</Label>
                <Input
                  type="tel"
                  value={address.telefone}
                  onChange={(e) => setAddress({ ...address, telefone: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Email de Contato RH</Label>
                <Input
                  type="email"
                  value={address.emailRh}
                  onChange={(e) => setAddress({ ...address, emailRh: e.target.value })}
                  className="focus-visible:ring-[#ea5543]"
                  required
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/30 pt-6">
            <Button
              type="submit"
              className="ml-auto w-full sm:w-auto bg-[#ea5543] hover:bg-[#ea5543]/90 text-white"
            >
              <Save className="h-4 w-4 mr-2" /> Salvar Endereço
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
