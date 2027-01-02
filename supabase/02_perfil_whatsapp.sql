-- Já aplicado no projeto dela, depois do 01.
create or replace function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, email, nome, whatsapp)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'nome', ''), coalesce(new.raw_user_meta_data ->> 'whatsapp', ''));
  return new;
end;
$$;

revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
