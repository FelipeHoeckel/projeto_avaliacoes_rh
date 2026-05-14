import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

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
    const { action, id, email, password, nome, role, status } = payload

    if (action === 'createUser') {
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name: nome, role },
      })

      if (authError)
        return new Response(JSON.stringify({ error: authError.message }), {
          headers: corsHeaders,
          status: 400,
        })

      const { error: dbError } = await supabaseAdmin.from('usuarios').insert({
        id: authData.user.id,
        email,
        nome,
        role,
        status,
      })

      if (dbError) {
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
        return new Response(JSON.stringify({ error: dbError.message }), {
          headers: corsHeaders,
          status: 400,
        })
      }

      return new Response(JSON.stringify({ success: true, user: authData.user }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (action === 'inviteUser') {
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.inviteUserByEmail(
        email,
        {
          data: { name: nome, role },
        },
      )

      if (authError)
        return new Response(JSON.stringify({ error: authError.message }), {
          headers: corsHeaders,
          status: 400,
        })

      const { error: dbError } = await supabaseAdmin.from('usuarios').upsert(
        {
          id: authData.user.id,
          email,
          nome,
          role: role || 'Colaborador',
          status: status !== undefined ? status : true,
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

    if (action === 'deleteUser') {
      const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id)
      if (authError)
        return new Response(JSON.stringify({ error: authError.message }), {
          headers: corsHeaders,
          status: 400,
        })
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      headers: corsHeaders,
      status: 400,
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: corsHeaders,
      status: 500,
    })
  }
})
