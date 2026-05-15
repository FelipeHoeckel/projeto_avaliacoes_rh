import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { Loader2, TrendingUp } from 'lucide-react'
import logoImg from '@/assets/logo-dicorpo-sem-fundo-preto3-7982b.png'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('adm@dicorpo.com.br')
  const [password, setPassword] = useState('inovacao2026*')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { signIn, user, loading } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (user && !loading) {
      navigate('/')
    }
  }, [user, loading, navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const { error } = await signIn(email, password)

    if (error) {
      let description = error.message
      if (error.message === 'Invalid login credentials') {
        description = 'E-mail ou senha incorretos.'
      }

      toast({
        title: 'Erro ao fazer login',
        description: description,
        variant: 'destructive',
      })
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl border bg-card p-8 shadow-lg">
        <div className="flex flex-col items-center space-y-4">
          <img src={logoImg} alt="Dicorpo" className="h-14 w-auto object-contain" />
          <div className="flex flex-col items-center space-y-2">
            <div className="flex items-center justify-center space-x-2">
              <TrendingUp className="h-8 w-8 text-[#ea5543]" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground text-center">PDI</h1>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Entre com suas credenciais para acessar a plataforma
            </p>
          </div>
        </div>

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
                disabled={isSubmitting || loading}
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
                disabled={isSubmitting || loading}
              />
            </div>
          </div>
          <Button
            type="submit"
            className="w-full bg-[#ea5543] text-white hover:bg-[#ee725f] transition-transform active:scale-[0.98]"
            disabled={isSubmitting || loading}
          >
            {isSubmitting || loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Entrando...
              </>
            ) : (
              'Entrar'
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
