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
    const payload = await req.json()

    // Payload from Supabase Database Webhooks
    const action = payload.type // INSERT, UPDATE, DELETE
    const entity_type = payload.table
    const new_data = payload.record || {}
    const old_data = payload.old_record || {}

    // auth_uid can be sent via customized webhook payload if needed
    const user_id = payload.auth_uid || null

    const entity_id = action === 'DELETE' ? old_data.id : new_data.id

    let entity_name = 'Desconhecido'
    if (new_data.nome) entity_name = new_data.nome
    else if (new_data.titulo) entity_name = new_data.titulo
    else if (old_data.nome) entity_name = old_data.nome
    else if (old_data.titulo) entity_name = old_data.titulo
    else entity_name = `${entity_type} ${String(entity_id).substring(0, 8)}`

    let field_changed = ''
    let old_value = null
    let new_value = null

    if (action === 'UPDATE') {
      const changedKeys = []
      for (const key in new_data) {
        if (new_data[key] !== old_data[key] && !['updated_at', 'created_at'].includes(key)) {
          changedKeys.push(key)
        }
      }
      field_changed = changedKeys.join(', ')
      old_value = JSON.stringify(old_data)
      new_value = JSON.stringify(new_data)
    } else if (action === 'INSERT') {
      field_changed = 'todos'
      new_value = JSON.stringify(new_data)
    } else if (action === 'DELETE') {
      field_changed = 'todos'
      old_value = JSON.stringify(old_data)
    }

    if (action === 'UPDATE' && !field_changed) {
      return new Response(JSON.stringify({ message: 'No fields changed' }), {
        headers: corsHeaders,
        status: 200,
      })
    }

    const { error } = await supabase.from('audit_log').insert({
      user_id,
      entity_type,
      entity_id,
      entity_name,
      field_changed,
      old_value,
      new_value,
      action,
    })

    if (error) throw error

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: corsHeaders,
      status: 500,
    })
  }
})
