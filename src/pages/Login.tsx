import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, TrendingUp } from 'lucide-react'

type Modo = 'login' | 'recuperar'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('adm@dicorpo.com.br')
  const [password, setPassword] = useState('inovacao2026*')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [modo, setModo] = useState<Modo>('login')
  const [sucessoRecuperacao, setSucessoRecuperacao] = useState(false)
  const { signIn, user, loading } = useAuth()

  useEffect(() => {
    if (user && !loading) {
      navigate('/')
    }
  }, [user, loading, navigate])

  const trocarModo = (novo: Modo) => {
    setModo(novo)
    setErro(null)
    setSucessoRecuperacao(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro(null)
    setIsSubmitting(true)

    try {
      const { error } = await signIn(email, password)

      if (error) {
        const code = (error as { code?: string }).code
        const message = (error as { message?: string }).message ?? ''
        if (code === 'invalid_credentials' || message === 'Invalid login credentials') {
          setErro('E-mail ou senha inválidos.')
        } else {
          setErro('Não foi possível entrar agora. Tente novamente em instantes.')
        }
      }
    } catch {
      setErro('Não foi possível entrar agora. Tente novamente em instantes.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRecuperar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro(null)
    setSucessoRecuperacao(false)
    setIsSubmitting(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      })
      if (error) {
        setErro('Não foi possível enviar o link de recuperação. Verifique o e-mail informado.')
      } else {
        setSucessoRecuperacao(true)
      }
    } catch {
      setErro('Não foi possível enviar o link de recuperação. Tente novamente em instantes.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const desabilitado = isSubmitting || loading

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl border bg-card p-8 shadow-lg">
        <div className="flex flex-col items-center space-y-4">
          <div className="flex flex-col items-center space-y-2">
            <div className="flex items-center justify-center space-x-2">
              <TrendingUp className="h-8 w-8 text-[#ea5543]" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground text-center">
                PDI DICORPO
              </h1>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              {modo === 'login'
                ? 'Entre com suas credenciais para acessar a plataforma'
                : 'Informe seu e-mail para receber um link de recuperação de senha'}
            </p>
          </div>
        </div>

        {modo === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nome@empresa.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="focus-visible:ring-[#ea5543]"
                  disabled={desabilitado}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="focus-visible:ring-[#ea5543]"
                  disabled={desabilitado}
                />
              </div>
            </div>

            {erro && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {erro}
              </p>
            )}

            <Button
              type="submit"
              className="w-full bg-[#ea5543] text-white hover:bg-[#ee725f] transition-transform active:scale-[0.98]"
              disabled={desabilitado}
            >
              {desabilitado ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => trocarModo('recuperar')}
                className="text-sm text-[#ea5543] hover:underline"
                disabled={desabilitado}
              >
                Esqueci minha senha
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRecuperar} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email-recuperacao">E-mail</Label>
              <Input
                id="email-recuperacao"
                type="email"
                placeholder="nome@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="focus-visible:ring-[#ea5543]"
                disabled={desabilitado}
              />
            </div>

            {erro && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {erro}
              </p>
            )}
            {sucessoRecuperacao && (
              <p role="status" className="text-sm font-medium text-green-600">
                Enviamos um link de recuperação para seu e-mail.
              </p>
            )}

            <Button
              type="submit"
              className="w-full bg-[#ea5543] text-white hover:bg-[#ee725f] transition-transform active:scale-[0.98]"
              disabled={desabilitado}
            >
              {desabilitado ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enviando...
                </>
              ) : (
                'Enviar link de recuperação'
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => trocarModo('login')}
                className="text-sm text-[#ea5543] hover:underline"
                disabled={desabilitado}
              >
                Voltar para o login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
