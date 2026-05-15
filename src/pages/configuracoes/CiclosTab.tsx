import GerenciarCiclos from './ciclos/GerenciarCiclos'
import { useAuth } from '@/hooks/use-auth'
import { Card, CardContent } from '@/components/ui/card'
import { ShieldAlert } from 'lucide-react'

export default function CiclosTab() {
  const { profile, permissions } = useAuth()

  const hasAccess = profile?.role === 'Admin' || permissions['ciclos']

  if (!hasAccess) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Card className="border-none shadow-none md:border md:shadow-sm">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <ShieldAlert className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Acesso Restrito</h3>
            <p className="text-slate-500 max-w-md">
              Você não possui permissão para visualizar ou gerenciar os ciclos de avaliação.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <GerenciarCiclos />
    </div>
  )
}
