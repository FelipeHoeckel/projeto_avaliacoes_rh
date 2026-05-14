import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import nodemailer from 'npm:nodemailer'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, x-supabase-client-platform, apikey, content-type',
}

const supabaseUrl = Deno.env.get('SUPABASE_URL') || ''
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Função auxiliar para gerar o template HTML
const generateHtml = (titulo: string, mensagem: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${titulo}</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #f9c3ad; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
    <div style="background-color: #ea5543; padding: 20px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 24px;">PDI Dicorpo</h1>
    </div>
    <div style="padding: 30px; color: #333333;">
      <h2 style="color: #ea5543; margin-top: 0;">${titulo}</h2>
      <p style="font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
        ${mensagem}
      </p>
      <div style="text-align: center;">
        <a href="https://dashboard-web-responsivo-bd4e1.goskip.app/avaliacoes" style="background-color: #ee725f; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Acessar o Sistema</a>
      </div>
    </div>
    <div style="background-color: #f9c3ad; padding: 15px; text-align: center; color: #ea5543; font-size: 12px;">
      <p style="margin: 0;">Este é um e-mail automático. Por favor, não responda.</p>
    </div>
  </div>
</body>
</html>
`

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Buscar configurações SMTP do banco
    const { data: configData } = await supabase
      .from('configuracoes')
      .select('valor')
      .eq('chave', 'smtp_config')
      .maybeSingle()
    const smtpConfig = configData?.valor

    let transporter: any = null
    let smtpEmail = ''

    if (smtpConfig && smtpConfig.server && smtpConfig.email && smtpConfig.password) {
      smtpEmail = smtpConfig.email
      transporter = nodemailer.createTransport({
        host: smtpConfig.server,
        port: parseInt(smtpConfig.port) || 587,
        secure: smtpConfig.tls && parseInt(smtpConfig.port) === 465,
        requireTLS: smtpConfig.tls,
        auth: {
          user: smtpConfig.email,
          pass: smtpConfig.password,
        },
      })
    }

    const { data: avaliacoes, error: fetchError } = await supabase
      .from('avaliacoes')
      .select(`
        id, 
        colaborador_id, 
        gestor_id, 
        data_limite, 
        created_at,
        status,
        colaborador:colaboradores!avaliacoes_colaborador_id_fkey (id, nome, email),
        gestor:colaboradores!avaliacoes_gestor_id_fkey (id, nome, email)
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
      usuario: { id: string; email?: string | null } | null,
      colaborador_id: string,
      avaliacao_id: string,
      tipo: string,
      titulo: string,
      mensagem: string,
      periodo: 'diaria' | 'semanal' | 'unica',
      colabNome: string,
    ) => {
      if (!usuario || !usuario.id) return

      let query = supabase
        .from('notificacoes')
        .select('id')
        .eq('usuario_id', usuario.id)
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
        // Criar notificação in-app
        await supabase.from('notificacoes').insert({
          usuario_id: usuario.id,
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

        // Enviar E-mail via SMTP se o e-mail estiver disponível e as credenciais configuradas
        if (usuario.email && transporter && smtpEmail) {
          try {
            await transporter.sendMail({
              from: `"PDI Dicorpo" <${smtpEmail}>`,
              to: usuario.email,
              subject: `Avaliação Pendente - ${colabNome}`,
              html: generateHtml(titulo, mensagem),
            })
            console.log(`Email enviado com sucesso para: ${usuario.email}`)
          } catch (emailErr) {
            console.error(`Falha ao enviar email para ${usuario.email}:`, emailErr)
          }
        }
      }
    }

    for (const av of avaliacoes || []) {
      const createdAt = new Date(av.created_at)
      const dataLimite = new Date(av.data_limite)

      // Garantir que os dados aninhados sejam lidos corretamente
      const colabData = Array.isArray(av.colaborador) ? av.colaborador[0] : (av.colaborador as any)
      const gestorData = Array.isArray(av.gestor) ? av.gestor[0] : (av.gestor as any)

      const colabNome = colabData?.nome || 'Colaborador'

      const diffTimeCreated = now.getTime() - createdAt.getTime()
      const diffDaysCreated = diffTimeCreated / (1000 * 60 * 60 * 24)

      const diffTimeDeadline = dataLimite.getTime() - now.getTime()
      const diffDaysDeadline = Math.ceil(diffTimeDeadline / (1000 * 60 * 60 * 24))

      // 1. Quando uma avaliação é criada (nas últimas 48h para garantir execução do cron)
      if (diffDaysCreated <= 2) {
        const titulo = 'Nova Avaliação Criada'

        if (gestorData) {
          await notify(
            gestorData,
            av.colaborador_id,
            av.id,
            'avaliacao_criada',
            titulo,
            `Uma nova avaliação para ${colabNome} foi criada e requer sua atenção.`,
            'unica',
            colabNome,
          )
        }

        if (colabData) {
          await notify(
            colabData,
            av.colaborador_id,
            av.id,
            'avaliacao_criada',
            titulo,
            `Uma nova avaliação foi criada para você. Fique atento aos prazos.`,
            'unica',
            colabNome,
          )
        }
      }

      // 2 & 3. Enquanto pendente
      if (diffDaysDeadline <= 7 && diffDaysDeadline >= 0) {
        // (3) Faltam <= 7 dias: diária para ambos
        const titulo = 'Avaliação Próxima do Vencimento'

        if (gestorData) {
          await notify(
            gestorData,
            av.colaborador_id,
            av.id,
            'avaliacao_vencimento',
            titulo,
            `A avaliação de ${colabNome} vence em ${diffDaysDeadline} dias.`,
            'diaria',
            colabNome,
          )
        }

        if (colabData) {
          await notify(
            colabData,
            av.colaborador_id,
            av.id,
            'avaliacao_vencimento',
            titulo,
            `Sua avaliação vence em ${diffDaysDeadline} dias. Não deixe para a última hora.`,
            'diaria',
            colabNome,
          )
        }
      } else if (diffDaysDeadline > 7) {
        // (2) Mais de 7 dias: gestor (diária), colaborador (semanal)
        const titulo = 'Avaliação Pendente'

        if (gestorData) {
          await notify(
            gestorData,
            av.colaborador_id,
            av.id,
            'avaliacao_pendente',
            titulo,
            `A avaliação de ${colabNome} continua pendente.`,
            'diaria',
            colabNome,
          )
        }

        if (colabData) {
          await notify(
            colabData,
            av.colaborador_id,
            av.id,
            'avaliacao_pendente',
            titulo,
            `Você tem uma avaliação pendente aguardando andamento.`,
            'semanal',
            colabNome,
          )
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Notificações e e-mails processados com sucesso.' }),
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
