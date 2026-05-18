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

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const payload = await req.json()
    const { action, id, email, password, nome, role, status, grupo_id } = payload

    if (action === 'createUser') {
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name: nome, role },
      })

      if (authError)
        return new Response(JSON.stringify({ error: authError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        })

      const { error: dbError } = await supabaseAdmin.from('usuarios').insert({
        id: authData.user.id,
        email,
        nome,
        role,
        status,
        grupo_id: grupo_id || null,
      })
      if (dbError) {
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
        return new Response(JSON.stringify({ error: dbError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        })
      }

      return new Response(JSON.stringify({ success: true, user: authData.user }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (action === 'testSmtp') {
      const { server, port, email: smtpEmail, password: smtpPassword, tls } = payload.smtp
      const transporter = nodemailer.createTransport({
        host: server,
        port: parseInt(port) || 587,
        secure: tls && parseInt(port) === 465,
        requireTLS: tls,
        auth: {
          user: smtpEmail,
          pass: smtpPassword,
        },
      })

      try {
        await transporter.verify()
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        })
      }
    }

    if (action === 'inviteUser') {
      const { data: configData } = await supabaseAdmin
        .from('configuracoes')
        .select('valor')
        .eq('chave', 'smtp_config')
        .single()
      const smtpConfig = configData?.valor

      if (smtpConfig && smtpConfig.server && smtpConfig.email && smtpConfig.password) {
        const transporter = nodemailer.createTransport({
          host: smtpConfig.server,
          port: parseInt(smtpConfig.port) || 587,
          secure: smtpConfig.tls && parseInt(smtpConfig.port) === 465,
          requireTLS: smtpConfig.tls,
          auth: {
            user: smtpConfig.email,
            pass: smtpConfig.password,
          },
        })

        const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
          type: 'invite',
          email,
          options: { data: { name: nome, role: role || 'Colaborador' } },
        })

        if (linkError)
          return new Response(JSON.stringify({ error: linkError.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          })

        const actionLink = linkData.properties?.action_link
        const user = linkData.user

        const html = `
          <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #f9c3ad; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <div style="background-color: #ea5543; padding: 20px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px;">PDI Dicorpo</h1>
              </div>
              <div style="padding: 30px; color: #333333;">
                <h2 style="color: #ea5543; margin-top: 0;">Convite de Acesso</h2>
                <p style="font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                  Olá <strong>${nome}</strong>,<br><br>
                  Você foi convidado(a) para acessar a plataforma PDI Dicorpo.<br>
                  Clique no botão abaixo para aceitar o convite e criar a sua senha.
                </p>
                <div style="text-align: center;">
                  <a href="${actionLink}" style="background-color: #ea5543; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Acessar Sistema</a>
                </div>
              </div>
              <div style="background-color: #f9c3ad; padding: 15px; text-align: center; color: #ea5543; font-size: 12px;">
                <p style="margin: 0;">Se você não esperava este convite, pode desconsiderar este e-mail.</p>
              </div>
            </div>
          </div>
        `

        try {
          await transporter.sendMail({
            from: `"PDI Dicorpo" <${smtpConfig.email}>`,
            to: email,
            subject: 'Convite de Acesso - PDI Dicorpo',
            html,
          })
        } catch (mailError: any) {
          console.error('Mail send error:', mailError)
          return new Response(
            JSON.stringify({
              error: 'Falha ao enviar e-mail via SMTP configurado: ' + mailError.message,
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 },
          )
        }

        const { error: dbError } = await supabaseAdmin.from('usuarios').upsert(
          {
            id: user.id,
            email,
            nome,
            role: role || 'Colaborador',
            status: status !== undefined ? status : true,
            grupo_id: grupo_id || null,
          },
          { onConflict: 'id' },
        )

        if (dbError) {
          console.error('Error upserting user into usuarios table:', dbError)
        }

        return new Response(JSON.stringify({ success: true, user }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      } else {
        const { data: authData, error: authError } =
          await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
            data: { name: nome, role: role || 'Colaborador' },
          })

        if (authError)
          return new Response(JSON.stringify({ error: authError.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          })

        const { error: dbError } = await supabaseAdmin.from('usuarios').upsert(
          {
            id: authData.user.id,
            email,
            nome,
            role: role || 'Colaborador',
            status: status !== undefined ? status : true,
            grupo_id: grupo_id || null,
          },
          { onConflict: 'id' },
        )

        if (dbError) {
          console.error('Error upserting user into usuarios table:', dbError)
        }

        return new Response(JSON.stringify({ success: true, user: authData.user }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

    if (action === 'deleteUser') {
      const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id)
      if (authError)
        return new Response(JSON.stringify({ error: authError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        })
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (action === 'updateUserPassword') {
      const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(id, {
        password: password,
      })
      if (authError)
        return new Response(JSON.stringify({ error: authError.message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        })
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (action === 'resetPassword') {
      const { data: configData } = await supabaseAdmin
        .from('configuracoes')
        .select('valor')
        .eq('chave', 'smtp_config')
        .single()
      const smtpConfig = configData?.valor

      if (smtpConfig && smtpConfig.server && smtpConfig.email && smtpConfig.password) {
        const transporter = nodemailer.createTransport({
          host: smtpConfig.server,
          port: parseInt(smtpConfig.port) || 587,
          secure: smtpConfig.tls && parseInt(smtpConfig.port) === 465,
          requireTLS: smtpConfig.tls,
          auth: {
            user: smtpConfig.email,
            pass: smtpConfig.password,
          },
        })

        const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
          type: 'recovery',
          email,
        })

        if (linkError)
          return new Response(JSON.stringify({ error: linkError.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          })

        const actionLink = linkData.properties?.action_link

        const html = `
          <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #f9c3ad; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <div style="background-color: #ea5543; padding: 20px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px;">PDI Dicorpo</h1>
              </div>
              <div style="padding: 30px; color: #333333;">
                <h2 style="color: #ea5543; margin-top: 0;">Redefinição de Senha</h2>
                <p style="font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                  Olá,<br><br>
                  Recebemos uma solicitação para redefinir a senha da sua conta.<br>
                  Clique no botão abaixo para criar uma nova senha.
                </p>
                <div style="text-align: center;">
                  <a href="${actionLink}" style="background-color: #ea5543; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Redefinir Senha</a>
                </div>
              </div>
              <div style="background-color: #f9c3ad; padding: 15px; text-align: center; color: #ea5543; font-size: 12px;">
                <p style="margin: 0;">Se você não solicitou esta alteração, pode desconsiderar este e-mail.</p>
              </div>
            </div>
          </div>
        `

        try {
          await transporter.sendMail({
            from: `"PDI Dicorpo" <${smtpConfig.email}>`,
            to: email,
            subject: 'Redefinição de Senha - PDI Dicorpo',
            html,
          })
        } catch (mailError: any) {
          console.error('Mail send error:', mailError)
          return new Response(
            JSON.stringify({
              error: 'Falha ao enviar e-mail via SMTP configurado: ' + mailError.message,
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 },
          )
        }

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      } else {
        const { error: authError } = await supabaseAdmin.auth.resetPasswordForEmail(email)

        if (authError)
          return new Response(JSON.stringify({ error: authError.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
          })

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  }
})
