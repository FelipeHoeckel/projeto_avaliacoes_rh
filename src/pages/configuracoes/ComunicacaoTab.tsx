import { useState, useEffect } from 'react'
import { Server, Shield, Save, MailCheck, Loader2, Mail } from 'lucide-react'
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
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/lib/supabase/client'

export default function ComunicacaoTab() {
  const { toast } = useToast()
  const [isTesting, setIsTesting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const [smtp, setSmtp] = useState({
    email: '',
    password: '',
    server: '',
    port: '587',
    tls: true,
  })

  const [hrEmails, setHrEmails] = useState('')

  useEffect(() => {
    const loadConfig = async () => {
      setIsLoading(true)
      const { data } = await supabase
        .from('configuracoes')
        .select('valor')
        .eq('chave', 'smtp_config')
        .maybeSingle()

      if (data && data.valor) {
        const v = data.valor as any
        setSmtp({
          email: v.email || '',
          password: v.password || '',
          server: v.server || '',
          port: v.port || '587',
          tls: v.tls ?? true,
        })
        setHrEmails(v.hrEmails || '')
      }
      setIsLoading(false)
    }
    loadConfig()
  }, [])

  const handleTestConnection = async () => {
    setIsTesting(true)
    const res = await supabase.functions.invoke('manage-users', {
      body: { action: 'testSmtp', smtp },
    })
    setIsTesting(false)

    if (res.error || res.data?.error) {
      toast({
        title: 'Falha na conexão',
        description:
          res.error?.message || res.data?.error || 'Não foi possível conectar ao servidor.',
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Conexão bem-sucedida',
        description: 'O sistema conseguiu se comunicar com o servidor SMTP.',
        className: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      })
    }
  }

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const { error } = await supabase.from('configuracoes').upsert(
      {
        chave: 'smtp_config',
        valor: { ...smtp, hrEmails },
      },
      { onConflict: 'chave' },
    )

    setIsSaving(false)

    if (error) {
      toast({
        title: 'Erro ao salvar',
        description: error.message,
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Configurações salvas',
        description: 'Todas as configurações de comunicação foram atualizadas com sucesso.',
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#ea5543]" />
      </div>
    )
  }

  return (
    <form onSubmit={handleSaveAll} className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#f9c3ad]/30 rounded-md">
              <Server className="h-5 w-5 text-[#ea5543]" />
            </div>
            <div>
              <CardTitle>Configuração SMTP</CardTitle>
              <CardDescription>
                Parâmetros para envio de notificações transacionais pelo sistema (Ex: Convites,
                Alertas).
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
                placeholder="Ex: smtp.office365.com, smtp.gmail.com"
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
        <CardFooter className="bg-muted/30 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleTestConnection}
            disabled={isTesting || !smtp.server || !smtp.email}
            className="w-full sm:w-auto text-[#ea5543] border-[#ea5543]/30 hover:bg-[#f9c3ad]/20"
          >
            {isTesting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <MailCheck className="h-4 w-4 mr-2" />
            )}
            Testar Conexão
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#f9c3ad]/30 rounded-md">
              <Mail className="h-5 w-5 text-[#ea5543]" />
            </div>
            <div>
              <CardTitle>Contatos do RH</CardTitle>
              <CardDescription>
                Endereços que receberão cópias ou responderão aos colaboradores.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="hr-emails">E-mails do RH</Label>
            <Textarea
              id="hr-emails"
              value={hrEmails}
              onChange={(e) => setHrEmails(e.target.value)}
              placeholder="rh@empresa.com.br, recrutamento@empresa.com.br"
              className="focus-visible:ring-[#ea5543] min-h-[100px]"
            />
            <p className="text-sm text-muted-foreground">
              Separe múltiplos e-mails por vírgula ou quebra de linha.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end pb-10">
        <Button
          type="submit"
          disabled={isSaving}
          className="w-full sm:w-auto bg-[#ea5543] hover:bg-[#ea5543]/90 text-white"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Salvar Configurações
        </Button>
      </div>
    </form>
  )
}
