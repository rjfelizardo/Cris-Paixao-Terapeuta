-- Cris Paixão: estrutura inicial (perfis e sessões). Aplicado uma única vez no projeto dela.
begin;

create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  nome text not null default '',
  whatsapp text not null default '',
  papel text not null default 'cliente' check (papel in ('cliente', 'adm')),
  criado_em timestamptz not null default now()
);

create table public.sessoes (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references public.perfis (id) on delete set null,
  cliente_nome text not null default '',
  dia date not null,
  hora text not null check (hora in ('08:00','09:30','11:00','14:00','15:30','17:00')),
  status text not null default 'marcada' check (status in ('marcada', 'cancelada')),
  pago boolean not null default false,
  criado_em timestamptz not null default now()
);

-- impede duas sessões no mesmo horário
create unique index sessoes_horario_unico on public.sessoes (dia, hora) where status = 'marcada';
create index sessoes_cliente on public.sessoes (cliente_id);

-- cria o perfil de quem se cadastra (sempre como cliente)
create function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, email, nome)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'nome', ''));
  return new;
end;
$$;

create trigger ao_criar_usuario after insert on auth.users
for each row execute function public.criar_perfil();

create function public.sou_adm() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfis where id = (select auth.uid()) and papel = 'adm');
$$;

-- clientes veem só quais horários estão ocupados, sem saber de quem
create function public.horarios_ocupados(a_partir date) returns table (dia date, hora text)
language sql stable security definer set search_path = '' as $$
  select s.dia, s.hora from public.sessoes s where s.status = 'marcada' and s.dia >= a_partir;
$$;

alter table public.perfis enable row level security;
alter table public.sessoes enable row level security;

revoke all on public.perfis, public.sessoes from anon, authenticated;
grant select on public.perfis to authenticated;
grant update (nome, whatsapp) on public.perfis to authenticated; -- ninguém muda o próprio papel
grant select on public.sessoes to authenticated;
grant insert (cliente_id, cliente_nome, dia, hora, pago) on public.sessoes to authenticated;
grant update (status, pago) on public.sessoes to authenticated;

revoke execute on function public.criar_perfil() from public, anon, authenticated;
revoke execute on function public.sou_adm() from public, anon;
revoke execute on function public.horarios_ocupados(date) from public, anon;
grant execute on function public.sou_adm() to authenticated;
grant execute on function public.horarios_ocupados(date) to authenticated;

create policy perfis_ver on public.perfis for select to authenticated
  using (id = (select auth.uid()) or public.sou_adm());
create policy perfis_editar on public.perfis for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy sessoes_ver on public.sessoes for select to authenticated
  using (cliente_id = (select auth.uid()) or public.sou_adm());
create policy sessoes_marcar on public.sessoes for insert to authenticated
  with check (public.sou_adm() or (cliente_id = (select auth.uid()) and pago = false and dia > (now() at time zone 'America/Bahia')::date));
create policy sessoes_alterar on public.sessoes for update to authenticated
  using (public.sou_adm()) with check (public.sou_adm());

commit;
