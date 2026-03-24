import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

const supabase = createClient(supabaseUrl, supabaseServiceKey)

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { data: avaliacoes, error: fetchError } = await supabase
      .from('avaliacoes')
      .select(`
        id, 
        colaborador_id, 
        gestor_id, 
        data_limite, 
        created_at,
        status,
        colaboradores!avaliacoes_colaborador_id_fkey (nome)
      `)
      .eq('status', 'Pendente')

    if (fetchError) throw fetchError

    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)
    const startOfDayISO = startOfDay.toISOString()

    const startOfWeek = new Date(now)
    startOfWeek.setDate(startOfWeek.getDate() - 7)
    const startOfWeekISO = startOfWeek.toISOString()

    const notify = async (
      usuario_id: string | null,
      colaborador_id: string,
      avaliacao_id: string,
      tipo: string,
      titulo: string,
      mensagem: string,
      periodo: 'diaria' | 'semanal' | 'unica',
    ) => {
      if (!usuario_id) return

      let query = supabase
        .from('notificacoes')
        .select('id')
        .eq('usuario_id', usuario_id)
        .eq('avaliacao_id', avaliacao_id)
        .eq('tipo', tipo)

      if (periodo === 'diaria') {
        query = query.gte('data_criacao', startOfDayISO)
      } else if (periodo === 'semanal') {
        query = query.gte('data_criacao', startOfWeekISO)
      }

      const { data: existing, error } = await query.limit(1)

      if (error) {
        console.error('Error checking duplicates:', error)
        return
      }

      if (!existing || existing.length === 0) {
        await supabase.from('notificacoes').insert({
          usuario_id,
          colaborador_id,
          avaliacao_id,
          tipo,
          titulo,
          mensagem,
          link: '/avaliacoes',
          data_criacao: new Date().toISOString(),
          lido: false,
          lida: false,
        })
      }
    }

    for (const av of avaliacoes || []) {
      const createdAt = new Date(av.created_at)
      const dataLimite = new Date(av.data_limite)

      const colabNome = Array.isArray(av.colaboradores)
        ? av.colaboradores[0]?.nome
        : (av.colaboradores as any)?.nome || 'Colaborador'

      const diffTimeCreated = now.getTime() - createdAt.getTime()
      const diffDaysCreated = diffTimeCreated / (1000 * 60 * 60 * 24)

      const diffTimeDeadline = dataLimite.getTime() - now.getTime()
      const diffDaysDeadline = Math.ceil(diffTimeDeadline / (1000 * 60 * 60 * 24))

      // 1. Quando uma avaliação é criada (nas últimas 48h para garantir execução do cron)
      if (diffDaysCreated <= 2) {
        const titulo = 'Nova Avaliação Criada'
        const msgGestor = `Uma nova avaliação para ${colabNome} foi criada e requer sua atenção.`
        const msgColab = `Uma nova avaliação foi criada para você. Fique atento aos prazos.`

        await notify(
          av.gestor_id,
          av.colaborador_id,
          av.id,
          'avaliacao_criada',
          titulo,
          msgGestor,
          'unica',
        )
        await notify(
          av.colaborador_id,
          av.colaborador_id,
          av.id,
          'avaliacao_criada',
          titulo,
          msgColab,
          'unica',
        )
      }

      // 2 & 3. Enquanto pendente
      if (diffDaysDeadline <= 7 && diffDaysDeadline >= 0) {
        // (3) Faltam <= 7 dias: diária para ambos
        const titulo = 'Avaliação Próxima do Vencimento'
        const msgGestor = `A avaliação de ${colabNome} vence em ${diffDaysDeadline} dias.`
        const msgColab = `Sua avaliação vence em ${diffDaysDeadline} dias. Não deixe para a última hora.`

        await notify(
          av.gestor_id,
          av.colaborador_id,
          av.id,
          'avaliacao_vencimento',
          titulo,
          msgGestor,
          'diaria',
        )
        await notify(
          av.colaborador_id,
          av.colaborador_id,
          av.id,
          'avaliacao_vencimento',
          titulo,
          msgColab,
          'diaria',
        )
      } else if (diffDaysDeadline > 7) {
        // (2) Mais de 7 dias: gestor (diária), colaborador (semanal)
        const titulo = 'Avaliação Pendente'
        const msgGestor = `A avaliação de ${colabNome} continua pendente.`
        const msgColab = `Você tem uma avaliação pendente aguardando andamento.`

        await notify(
          av.gestor_id,
          av.colaborador_id,
          av.id,
          'avaliacao_pendente',
          titulo,
          msgGestor,
          'diaria',
        )
        await notify(
          av.colaborador_id,
          av.colaborador_id,
          av.id,
          'avaliacao_pendente',
          titulo,
          msgColab,
          'semanal',
        )
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Notificações processadas com sucesso.' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (err: any) {
    console.error('Error processing notifications:', err)
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
