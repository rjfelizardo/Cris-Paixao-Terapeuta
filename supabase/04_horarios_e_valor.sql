-- Já aplicado no projeto dela. Dias e horários de atendimento, folgas e valor da sessão.
create table public.config (
  id boolean primary key default true check (id),
  valor numeric(8,2) not null default 300 check (valor > 0),
  dias int[] not null default '{1,2,3,4,5}' check (dias <@ '{0,1,2,3,4,5,6}'::int[]),
  horas text[] not null default '{08:00,09:30,11:00,14:00,15:30,17:00}'
);
insert into public.config default values;

create table public.folgas (dia date primary key);

alter table public.config enable row level security;
alter table public.folgas enable row level security;
revoke all on public.config, public.folgas from anon, authenticated;
grant select on public.config, public.folgas to anon, authenticated;
grant update (valor, dias, horas) on public.config to authenticated;
grant insert, delete on public.folgas to authenticated;

create policy config_ver on public.config for select to anon, authenticated using (true);
create policy config_editar on public.config for update to authenticated using (public.sou_adm()) with check (public.sou_adm());
create policy folgas_ver on public.folgas for select to anon, authenticated using (true);
create policy folgas_criar on public.folgas for insert to authenticated with check (public.sou_adm());
create policy folgas_apagar on public.folgas for delete to authenticated using (public.sou_adm());

alter table public.sessoes drop constraint sessoes_hora_check;
alter table public.sessoes add constraint sessoes_hora_check check (hora ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');
alter table public.sessoes add column valor numeric(8,2) not null default 300;

-- grava o valor do dia da reserva e impede o cliente de marcar fora da agenda
create function public.conferir_sessao() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.config;
begin
  select * into c from public.config;
  new.valor := c.valor;
  if not public.sou_adm() and (
    not (extract(dow from new.dia)::int = any (c.dias))
    or not (new.hora = any (c.horas))
    or new.dia < date '2027-01-04'
    or exists (select 1 from public.folgas f where f.dia = new.dia)
  ) then
    raise exception 'horario indisponivel';
  end if;
  return new;
end;
$$;
revoke execute on function public.conferir_sessao() from public, anon, authenticated;
create trigger antes_de_marcar before insert on public.sessoes
for each row execute function public.conferir_sessao();
