import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { booking_id } = await req.json();
    if (typeof booking_id !== "string" || !/^[0-9a-f-]{36}$/i.test(booking_id)) throw new Error("ID de agendamento inválido.");
    const token = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
    const phoneId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
    if (!token || !phoneId) throw new Error("Configure os Secrets do WhatsApp antes de testar.");
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: b, error } = await admin.from("bookings").select("id,customer_name,phone,barber,service,booking_date,booking_time,status,created_at").eq("id", booking_id).single();
    if (error || !b) throw new Error("Agendamento não encontrado.");
    if (b.status === "Cancelado" || Date.now() - new Date(b.created_at).getTime() > 10 * 60 * 1000) throw new Error("Agendamento inválido ou fora da janela de teste.");
    const to = String(b.phone).replace(/\D/g, "");
    if (to.length < 10 || to.length > 13) throw new Error("WhatsApp do cliente inválido.");
    const version = Deno.env.get("WHATSAPP_GRAPH_VERSION") || "v26.0";
    const template = Deno.env.get("WHATSAPP_TEMPLATE_NAME") || "booking_confirmation";
    const language = Deno.env.get("WHATSAPP_TEMPLATE_LANGUAGE") || "pt_BR";
    const resp = await fetch(`https://graph.facebook.com/${version}/${phoneId}/messages`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "template", template: { name: template, language: { code: language }, components: [{ type: "body", parameters: [b.customer_name,b.barber,b.service,b.booking_date,b.booking_time].map(text => ({ type: "text", text: String(text) })) }] } }) });
    const result = await resp.json();
    if (!resp.ok) throw new Error(result?.error?.message || "A Meta recusou o envio.");
    return new Response(JSON.stringify({ success: true, message_id: result?.messages?.[0]?.id }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) { return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro inesperado" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } }); }
});