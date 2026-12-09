// Configure these two values after creating your Supabase project.
const SUPABASE_URL = "https://ytdccihpvehhphjwkpjd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_44L7F_P_58BUL9sQqDfAwA_YBa4xR5g";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("COLE_") && !SUPABASE_ANON_KEY.includes("COLE_");
const db = configured && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const form = document.querySelector("#booking-form");
const message = document.querySelector("#form-message");
const dateInput = document.querySelector("#booking-date");
const today = new Date(); dateInput.min = new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
function show(text,type){message.textContent=text;message.className="message "+type;}\nfunction addWhatsAppLink(data){const details=`Olá! Fiz uma solicitação de agendamento pelo site:\\nNome: ${data.customer_name}\\nWhatsApp: ${data.phone}\\nBarbeiro: ${data.barber}\\nServiço: ${data.service}\\nData: ${data.booking_date}\\nHorário: ${data.booking_time}\\nObservação: ${data.notes||"Nenhuma"}\\nPode confirmar, por favor?`;const link=document.createElement("a");link.href="https://wa.me/5522981612473?text="+encodeURIComponent(details);link.target="_blank";link.rel="noopener";link.textContent="Enviar solicitação pelo WhatsApp";link.style="display:inline-block;margin-top:10px;color:#c5a46d;font-weight:700";message.appendChild(document.createElement("br"));message.appendChild(link);}
form.addEventListener("submit",async(event)=>{
  event.preventDefault();
  const data=Object.fromEntries(new FormData(form).entries());
  const chosen=new Date(data.booking_date+"T12:00:00");
  if(chosen.getDay()===0||chosen.getDay()===6){show("Atendemos de segunda a sexta. Escolha um dia útil.","error");return;}
  const submit=form.querySelector("button");submit.disabled=true;submit.textContent="ENVIANDO...";
  try{
    if(db){
      const {data: saved,error}=await db.from("bookings").insert([{customer_name:data.customer_name.trim(),phone:data.phone.trim(),barber:data.barber,service:data.service,booking_date:data.booking_date,booking_time:data.booking_time,notes:data.notes.trim()}]).select("id").single();
      if(error){if(error.code==="23505")throw new Error("Esse horário já foi reservado para esse barbeiro. Escolha outro.");throw error;}
      show("Agendamento registrado! Tentando enviar a confirmação pelo WhatsApp...","success"); try { const { error: sendError } = await db.functions.invoke("send-whatsapp-confirmation", { body: { booking_id: saved.id } }); if (sendError) throw sendError; show("Agendamento registrado! A solicitação de envio da confirmação foi aceita pelo WhatsApp.","success"); } catch (sendError) { show("Agendamento registrado, mas o WhatsApp automático ainda não está configurado. Você pode avisar a barbearia manualmente:","success"); addWhatsAppLink(data); }
    }else{
      const bookings=JSON.parse(localStorage.getItem("barber_demo_bookings")||"[]");
      if(bookings.some(b=>b.barber===data.barber&&b.booking_date===data.booking_date&&b.booking_time===data.booking_time))throw new Error("Esse horário já está ocupado para esse barbeiro. Escolha outro.");
      bookings.push({...data,status:"Pendente",created_at:new Date().toISOString()});localStorage.setItem("barber_demo_bookings",JSON.stringify(bookings));
      show("Modo demonstração: pedido salvo somente neste aparelho. Configure o Supabase para receber reservas reais.","success");
    }
    form.reset();dateInput.min=new Date().toISOString().slice(0,10);
  }catch(error){show(error.message||"Não foi possível enviar. Tente novamente.","error");}
  finally{submit.disabled=false;submit.innerHTML='SOLICITAR AGENDAMENTO <span>→</span>';}
});