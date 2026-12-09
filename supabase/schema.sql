-- Execute este arquivo no SQL Editor do seu projeto Supabase.
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  phone text not null,
  barber text not null check (barber in ('Jhonatan','Richago')),
  service text not null,
  booking_date date not null,
  booking_time time not null,
  notes text,
  status text not null default 'Pendente' check (status in ('Pendente','Confirmado','Cancelado')),
  created_at timestamptz not null default now(),
  constraint unique_barber_slot unique (barber, booking_date, booking_time)
);
alter table public.bookings enable row level security;
-- Qualquer visitante pode solicitar reserva; não pode consultar dados de clientes.
drop policy if exists "Public can request booking" on public.bookings;
create policy "Public can request booking" on public.bookings for insert to anon, authenticated with check (status = 'Pendente');
-- Somente usuários autenticados (administradores cadastrados no Supabase Auth) podem consultar e gerenciar.
drop policy if exists "Admins can read bookings" on public.bookings;
create policy "Admins can read bookings" on public.bookings for select to authenticated using (true);
drop policy if exists "Admins can update bookings" on public.bookings;
create policy "Admins can update bookings" on public.bookings for update to authenticated using (true) with check (true);
drop policy if exists "Admins can delete bookings" on public.bookings;
create policy "Admins can delete bookings" on public.bookings for delete to authenticated using (true);
grant usage on schema public to anon, authenticated;
grant insert on public.bookings to anon, authenticated;
grant select, update, delete on public.bookings to authenticated;
