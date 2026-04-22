import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmailPayload {
  convocatoriaId: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { convocatoriaId } = await req.json() as EmailPayload

    // 1. Get Convocatoria details
    const { data: conv, error: convError } = await supabaseClient
      .from('convocatorias')
      .select('*, profiles(*)')
      .eq('id', convocatoriaId)
      .single()

    if (convError) throw convError

    // 2. Get PENDING Respostas and Atletas
    const { data: respostas, error: respError } = await supabaseClient
      .from('respostas')
      .select('*, atletas(*)')
      .eq('convocatoria_id', convocatoriaId)
      .eq('status', 'pendente')

    if (respError) throw respError

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
    if (!RESEND_API_KEY) {
      console.error("[send-reminder] RESEND_API_KEY not set")
      return new Response(JSON.stringify({ error: 'Resend API key not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    console.log(`[send-reminder] Sending reminders for convocatoria: ${conv.titulo}`)

    // 3. Send emails via Resend
    const emailPromises = respostas.map(async (resp) => {
      const confirmUrl = `${Deno.env.get('PUBLIC_URL') || 'https://convocaclube.vercel.app'}/confirmar/${resp.token}`
      
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${RESEND_API_KEY}`
        },
        body: JSON.stringify({
          from: 'ConvocaClube <convocatorias@resend.dev>',
          to: [resp.atletas.email],
          subject: `LEMBRETE: Convocatória ${conv.titulo}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
              <h2 style="color: #eab308;">⚠️ Lembrete de Convocatória</h2>
              <h1 style="margin-top: 0;">${conv.titulo}</h1>
              <p>Olá <strong>${resp.atletas.nome}</strong>,</p>
              <p>Ainda não respondeste à convocatória para o próximo evento. Precisamos da tua confirmação o quanto antes!</p>
              
              <div style="background: #fefce8; padding: 15px; border-radius: 8px; margin: 20px 0; border: 1px solid #fef08a;">
                <p><strong>📍 Local:</strong> ${conv.local || 'Não definido'}</p>
                <p><strong>📅 Data:</strong> ${new Date(conv.data_evento).toLocaleDateString('pt-PT')}</p>
              </div>

              <div style="margin-top: 30px; text-align: center;">
                <a href="${confirmUrl}" style="background: #22c55e; color: white; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                  Responder Agora
                </a>
              </div>
              
              <p style="font-size: 12px; color: #666; margin-top: 40px; text-align: center;">
                Prazo limite: ${new Date(conv.hora_limite).toLocaleString('pt-PT')}
              </p>
            </div>
          `
        })
      })

      return res.json()
    })

    await Promise.all(emailPromises)

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error: any) {
    console.error("[send-reminder] Error:", error.message)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
