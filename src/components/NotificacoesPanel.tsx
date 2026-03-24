import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Check, ExternalLink } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

interface Notificacao {
  id: string
  titulo: string
  mensagem: string
  tipo: string
  lido: boolean
  data_criacao: string
  avaliacao_id?: string
  link?: string
}

export function NotificacoesPanel() {
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([])
  const [open, setOpen] = useState(false)
  const [colaboradorId, setColaboradorId] = useState<string | null>(null)

  useEffect(() => {
    if (!user || !profile?.email) return

    const fetchColaborador = async () => {
      const { data } = await supabase
        .from('colaboradores' as any)
        .select('id')
        .eq('email', profile.email)
        .maybeSingle()

      if (data) {
        setColaboradorId(data.id)
        fetchNotificacoes(data.id)
      }
    }

    fetchColaborador()
  }, [user, profile])

  const fetchNotificacoes = async (colabId: string) => {
    const { data } = await supabase
      .from('notificacoes' as any)
      .select('id, titulo, mensagem, tipo, lido, data_criacao, avaliacao_id, link')
      .eq('usuario_id', colabId)
      .eq('lido', false)
      .order('data_criacao', { ascending: false })
      .limit(20)

    if (data) {
      setNotificacoes(data as Notificacao[])
    }
  }

  useEffect(() => {
    if (!colaboradorId) return

    const sub = supabase
      .channel('notificacoes_channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notificacoes',
          filter: `usuario_id=eq.${colaboradorId}`,
        },
        () => {
          fetchNotificacoes(colaboradorId)
        },
      )
      .subscribe()

    return () => {
      sub.unsubscribe()
    }
  }, [colaboradorId])

  const unreadCount = notificacoes.length

  const markAsRead = async (id: string) => {
    await supabase
      .from('notificacoes' as any)
      .update({ lido: true, data_leitura: new Date().toISOString() })
      .eq('id', id)

    setNotificacoes((prev) => prev.filter((n) => n.id !== id))
  }

  const markAllAsRead = async () => {
    if (!colaboradorId) return
    await supabase
      .from('notificacoes' as any)
      .update({ lido: true, data_leitura: new Date().toISOString() })
      .eq('usuario_id', colaboradorId)
      .eq('lido', false)

    setNotificacoes([])
  }

  const handleNotificationClick = async (n: Notificacao) => {
    if (!n.lido) {
      await markAsRead(n.id)
    }
    setOpen(false)
    if (n.link) {
      navigate(n.link)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative transition-colors hover:bg-[#f9c3ad]/20 hover:text-[#ea5543]"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#ea5543] border-2 border-background text-[8px] font-bold text-white animate-in zoom-in">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[340px] p-0" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50">
          <h4 className="font-semibold text-sm text-slate-800">Notificações Não Lidas</h4>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="h-auto py-1 text-xs px-2 text-[#ee725f] hover:text-[#ea5543] hover:bg-[#f9c3ad]/20"
            >
              <Check className="h-3 w-3 mr-1.5" /> Marcar lidas
            </Button>
          )}
        </div>
        <ScrollArea className="h-[320px]">
          {notificacoes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[260px] text-muted-foreground space-y-3 p-6 text-center">
              <div className="p-3 bg-slate-100 rounded-full">
                <Bell className="h-8 w-8 text-slate-300" />
              </div>
              <p className="text-sm">Você não tem novas notificações no momento.</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {notificacoes.map((n) => (
                <div
                  key={n.id}
                  className="px-4 py-3 border-b last:border-0 cursor-pointer transition-colors hover:bg-slate-50 bg-[#f9c3ad]/5 group"
                  onClick={() => handleNotificationClick(n)}
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 h-4 font-medium text-[#ea5543] border-[#ea5543]/30 bg-white"
                    >
                      {n.tipo === 'avaliacao_vencimento'
                        ? 'Vencimento'
                        : n.tipo === 'avaliacao_pendente'
                          ? 'Pendente'
                          : n.tipo === 'avaliacao_criada'
                            ? 'Nova Avaliação'
                            : 'Sistema'}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {formatDistanceToNow(new Date(n.data_criacao), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                  </div>
                  <h5 className="text-sm font-semibold text-slate-800 mb-0.5 leading-tight group-hover:text-[#ea5543] transition-colors">
                    {n.titulo || 'Aviso do Sistema'}
                  </h5>
                  <p className="text-xs leading-snug text-slate-600 line-clamp-2">{n.mensagem}</p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <div className="p-2 border-t bg-slate-50">
          <Button
            variant="ghost"
            className="w-full text-xs text-[#ea5543] hover:text-[#ee725f] hover:bg-[#f9c3ad]/20 h-8"
            onClick={() => {
              setOpen(false)
              navigate('/notificacoes')
            }}
          >
            Ver todas as notificações <ExternalLink className="w-3 h-3 ml-1.5" />
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
