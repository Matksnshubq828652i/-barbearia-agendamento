# Barbearia — site de agendamento

## O que já está pronto
- Página responsiva com agendamento para Jhonatan e Richago.
- Serviços: corte, barba, corte + barba e outro.
- Validação de segunda a sexta.
- Página de administração com login Supabase, listagem e confirmação/cancelamento.
- Experiências e valores informativos: PS4 (R$ 3/ficha), sinuca (R$ 1/ficha), boxe recreativo e bebidas para maiores de 18 anos.

## Ativar reservas reais
1. Crie um projeto em https://supabase.com.
2. No Supabase, abra SQL Editor, cole e execute o conteúdo de `supabase/schema.sql`.
3. Em Project Settings → API, copie Project URL e a chave pública/anon (nunca use service_role no site).
4. Cole os dois valores nos campos `SUPABASE_URL` e `SUPABASE_ANON_KEY` em `app.js`, e em `URL` e `KEY` no script de `admin.html`.
5. Em Authentication → Users, crie o usuário e senha do administrador. Não habilite cadastro público.
6. Faça deploy deste repositório na Vercel: https://vercel.com/new e importe o repositório GitHub.

## Observações importantes
- Sem configurar o Supabase, o formulário funciona apenas em modo demonstração no aparelho do visitante; não envia reservas para a barbearia.
- A restrição única no banco evita duas reservas para o mesmo barbeiro, data e horário.
- As políticas RLS impedem visitantes de ler dados pessoais dos clientes. Somente usuários autenticados conseguem acessar o painel.
- Ajuste os horários de funcionamento e os serviços/preços conforme a operação real da barbearia.
- O boxe deve ser recreativo, supervisionado, com equipamento de proteção e regras de segurança. Não permita participação sob efeito de álcool.
