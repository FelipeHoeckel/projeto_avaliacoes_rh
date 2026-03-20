import { Calendar, Clock, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const cycles = [
  {
    id: 1,
    title: 'Avaliação de Desempenho H1 2026',
    status: 'Em andamento',
    dueDate: '15 de Abril, 2026',
    completion: 68,
    type: '360 Graus',
    description: 'Avaliação semestral focada em competências técnicas e comportamentais.',
  },
  {
    id: 2,
    title: 'Pesquisa de Clima Organizacional',
    status: 'Pendente',
    dueDate: '30 de Maio, 2026',
    completion: 0,
    type: 'Pesquisa',
    description: 'Levantamento anual sobre a satisfação e engajamento das equipes.',
  },
  {
    id: 3,
    title: 'Avaliação de Liderança 2025',
    status: 'Concluída',
    dueDate: '10 de Dezembro, 2025',
    completion: 100,
    type: 'Top-Down',
    description: 'Feedback focado no desenvolvimento do corpo diretivo.',
  },
  {
    id: 4,
    title: 'Autoavaliação Trimestral',
    status: 'Atrasada',
    dueDate: '01 de Março, 2026',
    completion: 45,
    type: 'Autoavaliação',
    description: 'Reflexão pessoal sobre metas e OKRs do trimestre passado.',
  },
]

export default function Avaliacoes() {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Em andamento':
        return <Clock className="h-4 w-4 text-primary" />
      case 'Concluída':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
      case 'Atrasada':
        return <AlertCircle className="h-4 w-4 text-destructive" />
      default:
        return <Calendar className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Em andamento':
        return (
          <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-none">
            Em andamento
          </Badge>
        )
      case 'Concluída':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-none">
            Concluída
          </Badge>
        )
      case 'Atrasada':
        return (
          <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-none">
            Atrasada
          </Badge>
        )
      default:
        return <Badge variant="secondary">Pendente</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Ciclos de Avaliação</h2>
          <p className="text-muted-foreground">Gerencie as campanhas de feedback e performance.</p>
        </div>
        <Button className="w-full sm:w-auto">Novo Ciclo</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {cycles.map((cycle) => (
          <Card
            key={cycle.id}
            className="group hover:shadow-md transition-all duration-300 border-l-4 hover:-translate-y-1"
            style={{
              borderLeftColor:
                cycle.status === 'Concluída'
                  ? '#10b981'
                  : cycle.status === 'Atrasada'
                    ? '#ef4444'
                    : cycle.status === 'Em andamento'
                      ? 'hsl(var(--primary))'
                      : '#9ca3af',
            }}
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start mb-2">
                {getStatusBadge(cycle.status)}
                <Badge variant="outline" className="text-xs font-normal bg-background">
                  {cycle.type}
                </Badge>
              </div>
              <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">
                {cycle.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{cycle.description}</p>

              <div className="space-y-3">
                <div className="flex items-center text-sm text-foreground/80">
                  {getStatusIcon(cycle.status)}
                  <span className="ml-2 font-medium">Prazo: {cycle.dueDate}</span>
                </div>

                {cycle.status !== 'Pendente' && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Taxa de Resposta</span>
                      <span className="font-medium">{cycle.completion}%</span>
                    </div>
                    <div className="h-2 w-full bg-secondary/30 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: `${cycle.completion}%`,
                          backgroundColor: cycle.status === 'Concluída' ? '#10b981' : '',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="pt-0">
              <Button
                variant="ghost"
                className="w-full justify-between text-primary hover:text-primary hover:bg-primary/5"
              >
                Ver Detalhes <ChevronRight className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
