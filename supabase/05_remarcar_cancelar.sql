-- Já aplicado no projeto dela. Cliente remarca ou cancela a própria sessão com 24h de antecedência.
create function public.cancelar_sessao(a_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.sessoes;
begin
  select * into s from public.sessoes where id = a_id and cliente_id = (select auth.uid()) and status = 'marcada' for update;
  if not found then raise exception 'sessao nao encontrada'; end if;
  if (s.dia + s.hora::time) at time zone 'America/Bahia' < now() + interval '24 hours' then raise exception 'prazo'; end if;
  if s.pago then raise exception 'paga'; end if;
  update public.sessoes set status = 'cancelada' where id = a_id;
end;
$$;

create function public.remarcar_sessao(a_id uuid, a_dia date, a_hora text) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.sessoes; c public.config;
begin
  select * into s from public.sessoes where id = a_id and cliente_id = (select auth.uid()) and status = 'marcada' for update;
  if not found then raise exception 'sessao nao encontrada'; end if;
  if (s.dia + s.hora::time) at time zone 'America/Bahia' < now() + interval '24 hours' then raise exception 'prazo'; end if;
  select * into c from public.config;
  if not (extract(dow from a_dia)::int = any (c.dias))
    or not (a_hora = any (c.horas))
    or a_dia < date '2027-01-04'
    or (a_dia + a_hora::time) at time zone 'America/Bahia' < now() + interval '24 hours'
    or exists (select 1 from public.folgas f where f.dia = a_dia) then
    raise exception 'horario indisponivel';
  end if;
  update public.sessoes set dia = a_dia, hora = a_hora where id = a_id;
end;
$$;

revoke execute on function public.cancelar_sessao(uuid) from public, anon;
revoke execute on function public.remarcar_sessao(uuid, date, text) from public, anon;
grant execute on function public.cancelar_sessao(uuid) to authenticated;
grant execute on function public.remarcar_sessao(uuid, date, text) to authenticated;
