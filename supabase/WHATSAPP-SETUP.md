# WhatsApp Cloud API — teste

O site chama a Edge Function `send-whatsapp-confirmation` após salvar a reserva. Os tokens ficam nos Secrets do servidor, nunca no navegador ou no GitHub.

## Meta
1. Acesse https://developers.facebook.com/ e crie um app com o caso de uso WhatsApp.
2. Abra WhatsApp > API Setup e use o número de teste fornecido pela Meta.
3. Adicione seu número pessoal como destinatário de teste e confirme-o.
4. Copie o Temporary access token e o Phone Number ID.
5. Crie/aprove o modelo `booking_confirmation`, idioma `pt_BR`, com este corpo e cinco variáveis exatamente nesta ordem:
   `Olá, {{1}}! Recebemos seu pedido de agendamento. Barbeiro: {{2}}. Serviço: {{3}}. Data: {{4}}. Horário: {{5}}. Aguarde a confirmação da barbearia.`

## Supabase
Publique `supabase/functions/send-whatsapp-confirmation/index.ts` como Edge Function chamada `send-whatsapp-confirmation`. Configure os Secrets:
- `WHATSAPP_ACCESS_TOKEN` = token temporário da Meta
- `WHATSAPP_PHONE_NUMBER_ID` = Phone Number ID do número de teste
- `WHATSAPP_TEMPLATE_NAME` = `booking_confirmation`
- `WHATSAPP_TEMPLATE_LANGUAGE` = `pt_BR`
- `WHATSAPP_GRAPH_VERSION` = versão atual exibida no painel Meta

O Supabase disponibiliza `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` no ambiente das Edge Functions. Se precisar cadastrá-los manualmente, faça isso somente nos Secrets do Supabase. Nunca envie a service role key ou o token da Meta pelo chat.

O destinatário precisa estar autorizado na lista de números de teste da Meta. O modelo precisa estar aprovado. Tokens temporários expiram. A reserva permanece salva mesmo quando o WhatsApp falha; nesse caso o site oferece o envio manual.
