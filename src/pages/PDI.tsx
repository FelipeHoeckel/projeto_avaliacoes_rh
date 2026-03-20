import { Target, TrendingUp, Award, BookOpen, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

const activePlans = [
  {
    id: 1,
    employee: 'Carlos Eduardo',
    avatar: '1',
    role: 'Dev Frontend',
    goal: 'Liderança Técnica',
    progress: 75,
    status: 'Em andamento',
    deadline: 'Dez 2026',
  },
  {
    id: 2,
    employee: 'Mariana Costa',
    avatar: '20',
    role: 'Analista de RH',
    goal: 'Certificação DHO',
    progress: 30,
    status: 'Atrasado',
    deadline: 'Jun 2026',
  },
  {
    id: 3,
    employee: 'Roberto Almeida',
    avatar: '3',
    role: 'Gerente',
    goal: 'Gestão Ágil Avançada',
    progress: 100,
    status: 'Concluído',
    deadline: 'Fev 2026',
  },
]

export default function PDI() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Plano de Desenvolvimento Individual
          </h2>
          <p className="text-muted-foreground">
            Acompanhe as metas e evolução de carreira dos colaboradores.
          </p>
        </div>
        <Button>Novo PDI</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-primary text-primary-foreground border-none">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-primary-foreground/80 font-medium mb-1">PDIs Ativos</p>
              <h3 className="text-4xl font-bold">124</h3>
            </div>
            <div className="p-3 bg-white/20 rounded-full">
              <Target className="h-6 w-6 text-white" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-muted-foreground font-medium mb-1">Taxa de Conclusão</p>
              <h3 className="text-4xl font-bold text-foreground">68%</h3>
            </div>
            <div className="p-3 bg-accent/30 rounded-full">
              <Award className="h-6 w-6 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-muted-foreground font-medium mb-1">Horas de Treinamento</p>
              <h3 className="text-4xl font-bold text-foreground">1.2k</h3>
            </div>
            <div className="p-3 bg-secondary/20 rounded-full">
              <TrendingUp className="h-6 w-6 text-secondary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Planos em Destaque</CardTitle>
          <CardDescription>Acompanhamento detalhado das metas recentes.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {activePlans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col sm:flex-row gap-4 items-start sm:items-center p-4 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border"
              >
                <div className="flex items-center gap-4 min-w-[200px]">
                  <Avatar>
                    <AvatarImage
                      src={`https://img.usecurling.com/ppl/thumbnail?seed=${plan.avatar}`}
                    />
                    <AvatarFallback>{plan.employee.substring(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold text-sm">{plan.employee}</h4>
                    <p className="text-xs text-muted-foreground">{plan.role}</p>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" /> {plan.goal}
                    </span>
                    <span className="text-muted-foreground">{plan.progress}%</span>
                  </div>
                  <Progress value={plan.progress} className="h-2" />
                </div>

                <div className="flex items-center gap-3 sm:min-w-[180px] justify-end mt-2 sm:mt-0">
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" /> {plan.deadline}
                  </div>
                  {plan.status === 'Concluído' ? (
                    <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                      Concluído
                    </Badge>
                  ) : plan.status === 'Atrasado' ? (
                    <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/10">
                      Atrasado
                    </Badge>
                  ) : (
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
                      Em andamento
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
