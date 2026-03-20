import { useNavigate } from 'react-router-dom'
import { HeartPulse, Mail, Lock } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const Index = () => {
  const navigate = useNavigate()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    // Simulated authentication
    navigate('/cadastros')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="flex flex-col items-center mb-8 text-primary">
          <HeartPulse className="h-12 w-12 mb-4" />
          <h1 className="text-3xl font-bold tracking-tight text-foreground">HR Pulse</h1>
          <p className="text-muted-foreground">Gestão de Performance e Pessoas</p>
        </div>

        <Card className="shadow-lg border-t-4 border-t-primary">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl">Acessar Plataforma</CardTitle>
            <CardDescription>Insira suas credenciais corporativas para entrar</CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail Corporativo</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="nome.sobrenome@empresa.com"
                    required
                    className="pl-9 focus-visible:ring-primary"
                    defaultValue="ana.souza@empresa.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Senha</Label>
                  <a
                    href="#"
                    className="text-sm text-primary hover:underline hover:text-secondary transition-colors"
                  >
                    Esqueci minha senha
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    required
                    className="pl-9 focus-visible:ring-primary"
                    defaultValue="password123"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                type="submit"
                className="w-full text-base transition-transform active:scale-[0.98]"
              >
                Entrar
              </Button>
            </CardFooter>
          </form>
        </Card>
        <p className="text-center text-sm text-muted-foreground mt-6">
          &copy; {new Date().getFullYear()} Empresa Fictícia SA. Todos os direitos reservados.
        </p>
      </div>
    </div>
  )
}

export default Index
