import { UsersRound, GraduationCap, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const departments = [
  { name: 'Tecnologia', focus: 'Adoção de IA', progress: 60, members: 45 },
  { name: 'Vendas', focus: 'Técnicas de Negociação', progress: 85, members: 30 },
  { name: 'Marketing', focus: 'Growth Hacking', progress: 40, members: 15 },
]

const upcomingTrainings = [
  { id: 1, title: 'Workshop de Comunicação Não Violenta', date: '25 Abr, 14:00', dept: 'Todos' },
  { id: 2, title: 'Treinamento de Liderança Situacional', date: '02 Mai, 09:00', dept: 'Gestores' },
  { id: 3, title: 'Imersão em React & Vite', date: '10 Mai, 10:00', dept: 'Tecnologia' },
]

export default function PDC() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Plano de Desenvolvimento Coletivo
          </h2>
          <p className="text-muted-foreground">
            Iniciativas de capacitação para times e departamentos.
          </p>
        </div>
        <Button>Novo Plano Coletivo</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UsersRound className="h-5 w-5 text-primary" /> Status por Departamento
              </CardTitle>
              <CardDescription>Progresso das metas coletivas no ciclo atual.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {departments.map((dept, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between items-end">
                    <div>
                      <h4 className="font-semibold">{dept.name}</h4>
                      <p className="text-sm text-muted-foreground">Foco: {dept.focus}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-primary">{dept.progress}%</span>
                      <p className="text-xs text-muted-foreground">{dept.members} colaboradores</p>
                    </div>
                  </div>
                  <div className="h-2.5 w-full bg-secondary/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${dept.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-accent/10 border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <GraduationCap className="h-5 w-5 text-primary" /> Próximos Treinamentos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingTrainings.map((t) => (
                  <div
                    key={t.id}
                    className="bg-background p-3 rounded-lg border shadow-sm flex items-start gap-3"
                  >
                    <div className="bg-primary/10 p-2 rounded-md shrink-0">
                      <CalendarIcon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold leading-tight mb-1">{t.title}</h5>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{t.date}</span>
                        <span>•</span>
                        <Badge variant="secondary" className="text-[10px] px-1 py-0">
                          {t.dept}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="link" className="w-full mt-4 text-primary">
                Ver Calendário Completo <ArrowUpRight className="h-4 w-4 ml-1" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function CalendarIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  )
}
