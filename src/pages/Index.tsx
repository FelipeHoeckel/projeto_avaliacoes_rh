import { useNavigate } from 'react-router-dom'
import { HeartPulse, LayoutDashboard } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'

const Index = () => {
  const navigate = useNavigate()
  const { profile, permissions } = useAuth()

  const handleNavigate = () => {
    const isAdmin = profile?.role === 'Admin'

    if (isAdmin) {
      navigate('/cadastros')
    } else {
      if (permissions['avaliacoes']) {
        navigate('/avaliacoes')
      } else if (
        permissions['colaboradores'] ||
        permissions['setores'] ||
        permissions['descritivos']
      ) {
        navigate('/cadastros')
      } else if (permissions['pdi']) {
        navigate('/pdi')
      } else if (permissions['pdc']) {
        navigate('/pdc')
      } else if (permissions['relatorios']) {
        navigate('/relatorios')
      } else {
        navigate('/configuracoes')
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="flex flex-col items-center mb-8 text-[#ea5543]">
          <HeartPulse className="h-12 w-12 mb-4" />
          <h1 className="text-3xl font-bold tracking-tight text-foreground">HR Pulse</h1>
          <p className="text-muted-foreground">Gestão de Performance e Pessoas</p>
        </div>

        <Card className="shadow-lg border-t-4 border-t-[#ea5543]">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl">
              Bem-vindo(a), {profile?.nome?.split(' ')[0] || 'Usuário'}
            </CardTitle>
            <CardDescription>
              Acesse o painel para gerenciar suas atividades e desempenho.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pb-8 pt-2">
            <Button
              onClick={handleNavigate}
              className="w-full text-base bg-[#ea5543] hover:bg-[#ee725f] text-white transition-transform active:scale-[0.98] h-12"
            >
              <LayoutDashboard className="w-5 h-5 mr-2" />
              Ir para o Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Index
