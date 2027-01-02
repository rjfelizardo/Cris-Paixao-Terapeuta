-- Já aplicado no projeto dela. Link do Meet de cada sessão (só a adm altera; o cliente vê o da própria).
alter table public.sessoes add column link text not null default '' check (link = '' or link like 'https://meet.google.com/%');
grant update (link) on public.sessoes to authenticated;
