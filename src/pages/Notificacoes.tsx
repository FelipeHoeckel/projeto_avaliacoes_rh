import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/use-auth'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Bell, CheckCircle2, ArrowRight, Filter, AlertCircle, Info, Inbox } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'

interface Notificacao {
  id: string
  titulo: string
  mensagem: string
  tipo: string
  lido: boolean
  data_criacao: string
  link?: string
  avaliacao_id?: string
}

export default function Notificacoes() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { toast } = useToast()

  const [allNotificacoes, setAllNotificacoes] = useState<Notificacao[]>([])
  const [loading, setLoading] = useState(true)
  const [colaboradorId, setColaboradorId] = useState<string | null>(null)

  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')

  useEffect(() => {
    if (!profile?.email) return

    const fetchColaboradorAndNotificacoes = async () => {
      setLoading(true)
      try {
        const { data: colab } = await supabase
          .from('colaboradores' as any)
          .select('id')
          .eq('email', profile.email)
          .maybeSingle()

        if (colab) {
          setColaboradorId(colab.id)
          const { data: notifs } = await supabase
            .from('notificacoes' as any)
            .select('id, titulo, mensagem, tipo, lido, data_criacao, avaliacao_id, link')
            .eq('usuario_id', colab.id)
            .order('data_criacao', { ascending: false })

          if (notifs) {
            setAllNotificacoes(notifs as Notificacao[])
          }
        }
      } catch (error) {
        toast({ title: 'Erro ao carregar notificações', variant: 'destructive' })
      } finally {
        setLoading(false)
      }
    }

    fetchColaboradorAndNotificacoes()
  }, [profile, toast])

  const markAllAsRead = async () => {
    if (!colaboradorId) return

    const unreadCount = allNotificacoes.filter((n) => !n.lido).length
    if (unreadCount === 0) return

    try {
      await supabase
        .from('notificacoes' as any)
        .update({ lido: true, data_leitura: new Date().toISOString() })
        .eq('usuario_id', colaboradorId)
        .eq('lido', false)

      setAllNotificacoes((prev) => prev.map((n) => ({ ...n, lido: true })))
      toast({
        title: 'Notificações atualizadas',
        description: 'Todas as notificações foram marcadas como lidas.',
        className: 'bg-[#2ecc71] text-white border-none',
      })
    } catch (error) {
      toast({ title: 'Erro ao atualizar', variant: 'destructive' })
    }
  }

  const handleNotificationClick = async (n: Notificacao) => {
    if (!n.lido) {
      try {
        await supabase
          .from('notificacoes' as any)
          .update({ lido: true, data_leitura: new Date().toISOString() })
          .eq('id', n.id)

        setAllNotificacoes((prev) =>
          prev.map((item) => (item.id === n.id ? { ...item, lido: true } : item)),
        )
      } catch (error) {
        console.error('Failed to mark as read', error)
      }
    }

    if (n.link) {
      navigate(n.link)
    }
  }

  const filteredNotificacoes = allNotificacoes.filter((n) => {
    if (filterStatus === 'unread' && n.lido) return false
    if (filterStatus === 'read' && !n.lido) return false
    if (filterType !== 'all' && n.tipo !== filterType) return false
    return true
  })

  const unreadTotal = allNotificacoes.filter((n) => !n.lido).length

  const getTypeInfo = (tipo: string) => {
    switch (tipo) {
      case 'avaliacao_vencimento':
        return {
          label: 'Vencimento',
          color: 'bg-[#ea5543]/10 text-[#ea5543] border-[#ea5543]/20',
          icon: AlertCircle,
        }
      case 'avaliacao_pendente':
        return {
          label: 'Pendente',
          color: 'bg-[#ee725f]/10 text-[#ee725f] border-[#ee725f]/20',
          icon: Info,
        }
      case 'avaliacao_criada':
        return {
          label: 'Nova Avaliação',
          color: 'bg-[#f9c3ad]/30 text-[#ea5543] border-[#f9c3ad]',
          icon: Bell,
        }
      default:
        return {
          label: 'Sistema',
          color: 'bg-slate-100 text-slate-600 border-slate-200',
          icon: Bell,
        }
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-[#ea5543]" />
            Central de Notificações
            {unreadTotal > 0 && (
              <Badge className="ml-2 bg-[#ea5543] hover:bg-[#ee725f]">{unreadTotal} novas</Badge>
            )}
          </h2>
          <p className="text-muted-foreground mt-1">
            Acompanhe avisos importantes, prazos e atualizações do sistema.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={markAllAsRead}
          disabled={loading || unreadTotal === 0}
          className="border-[#ea5543] text-[#ea5543] hover:bg-[#f9c3ad]/20 hover:text-[#ea5543] transition-colors"
        >
          <CheckCircle2 className="w-4 h-4 mr-2" />
          Marcar todas como lidas
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-4 bg-slate-50/50">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mr-2">
            <Filter className="w-4 h-4" /> Filtros:
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-[200px] bg-white">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Status</SelectItem>
              <SelectItem value="unread">Não Lidas</SelectItem>
              <SelectItem value="read">Lidas</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full sm:w-[220px] bg-white">
              <SelectValue placeholder="Tipo de Notificação" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Tipos</SelectItem>
              <SelectItem value="avaliacao_criada">Nova Avaliação</SelectItem>
              <SelectItem value="avaliacao_pendente">Avaliação Pendente</SelectItem>
              <SelectItem value="avaliacao_vencimento">Proximidade de Vencimento</SelectItem>
              <SelectItem value="sistema">Avisos do Sistema</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#ea5543] border-t-transparent mb-4" />
            <p>Carregando notificações...</p>
          </div>
        ) : filteredNotificacoes.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-200 bg-slate-50">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                <Inbox className="h-8 w-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-medium text-slate-700 mb-1">
                Nenhuma notificação encontrada
              </h3>
              <p className="text-slate-500 max-w-sm">
                Você está em dia com seus avisos. Não há novas mensagens correspondentes aos filtros
                selecionados.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {filteredNotificacoes.map((n) => {
              const typeInfo = getTypeInfo(n.tipo)
              const Icon = typeInfo.icon

              return (
                <Card
                  key={n.id}
                  className={cn(
                    'transition-all duration-200 overflow-hidden cursor-pointer group hover:shadow-md',
                    !n.lido
                      ? 'border-[#ea5543]/30 bg-white'
                      : 'border-slate-200 bg-slate-50/50 opacity-80 hover:opacity-100',
                  )}
                  onClick={() => handleNotificationClick(n)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center">
                    <div
                      className={cn(
                        'w-1.5 h-auto sm:self-stretch',
                        !n.lido ? 'bg-[#ea5543]' : 'bg-transparent',
                      )}
                    />
                    <CardContent className="p-4 sm:p-5 flex-1 flex flex-col sm:flex-row gap-4 sm:items-center">
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge
                            variant="outline"
                            className={cn(
                              'text-[10px] uppercase font-bold tracking-wider',
                              typeInfo.color,
                            )}
                          >
                            {typeInfo.label}
                          </Badge>
                          {!n.lido && (
                            <Badge className="bg-[#ea5543] text-white text-[10px] px-1.5 py-0 h-4 hover:bg-[#ea5543]">
                              Novo
                            </Badge>
                          )}
                          <span className="text-xs text-slate-400 ml-auto sm:ml-2">
                            {format(new Date(n.data_criacao), "dd 'de' MMM, HH:mm")}
                            <span className="hidden sm:inline">
                              {' '}
                              (
                              {formatDistanceToNow(new Date(n.data_criacao), {
                                addSuffix: true,
                                locale: ptBR,
                              })}
                              )
                            </span>
                          </span>
                        </div>
                        <h4
                          className={cn(
                            'text-base font-semibold leading-tight',
                            !n.lido ? 'text-slate-900' : 'text-slate-700',
                          )}
                        >
                          {n.titulo}
                        </h4>
                        <p
                          className={cn(
                            'text-sm leading-relaxed',
                            !n.lido ? 'text-slate-600' : 'text-slate-500',
                          )}
                        >
                          {n.mensagem}
                        </p>
                      </div>

                      {n.link && (
                        <div className="pt-2 sm:pt-0 sm:pl-4 sm:border-l border-slate-100 shrink-0 flex items-center">
                          <span className="text-sm font-medium text-[#ea5543] group-hover:text-[#ee725f] flex items-center gap-1 transition-colors">
                            Acessar <ArrowRight className="w-4 h-4" />
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
