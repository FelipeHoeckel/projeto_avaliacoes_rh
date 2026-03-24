import { useState, useEffect } from 'react'
import { Bell, Check } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase/client'

interface Notificacao {
  id: string
  mensagem: string
  tipo: string
  lido: boolean
  data_criacao: string
  avaliacao_id?: string
}

export function NotificacoesPanel() {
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
      .select('id, mensagem, tipo, lido, data_criacao, avaliacao_id')
      .eq('usuario_id', colabId)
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

  const unreadCount = notificacoes.filter((n) => !n.lido).length

  const markAsRead = async (id: string) => {
    await supabase
      .from('notificacoes' as any)
      .update({ lido: true, data_leitura: new Date().toISOString() })
      .eq('id', id)

    setNotificacoes((prev) => prev.map((n) => (n.id === id ? { ...n, lido: true } : n)))
  }

  const markAllAsRead = async () => {
    if (!colaboradorId) return
    await supabase
      .from('notificacoes' as any)
      .update({ lido: true, data_leitura: new Date().toISOString() })
      .eq('usuario_id', colaboradorId)
      .eq('lido', false)

    setNotificacoes((prev) => prev.map((n) => ({ ...n, lido: true })))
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
            <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-[#ea5543] border-2 border-background animate-in zoom-in"></span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[340px] p-0" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/20">
          <h4 className="font-semibold text-sm">Notificações</h4>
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
            <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground space-y-3 p-6 text-center">
              <div className="p-3 bg-muted/50 rounded-full">
                <Bell className="h-8 w-8 opacity-40" />
              </div>
              <p className="text-sm">Você não tem novas notificações no momento.</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {notificacoes.map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 border-b last:border-0 cursor-pointer transition-colors hover:bg-muted/50 ${!n.lido ? 'bg-[#f9c3ad]/10' : ''}`}
                  onClick={() => !n.lido && markAsRead(n.id)}
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <Badge
                      variant="outline"
                      className={`text-[10px] px-1.5 py-0 h-4 font-medium ${!n.lido ? 'text-[#ea5543] border-[#ea5543]/30 bg-[#ea5543]/5' : 'text-muted-foreground bg-transparent'}`}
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
                  <p
                    className={`text-sm leading-snug ${!n.lido ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
                  >
                    {n.mensagem}
                  </p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
