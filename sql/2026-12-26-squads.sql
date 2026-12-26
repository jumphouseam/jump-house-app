-- Squads, escalas e grupos de WhatsApp. NÃO aplicado ainda.
begin;
create table public.squads (id bigint generated always as identity primary key, nome text not null unique check (length(trim(nome)) between 2 and 40), icone text not null default '⭐' check (length(icone) <= 8), created_at timestamptz not null default now());
create table public.squad_membros (squad_id bigint not null references public.squads(id) on delete cascade, user_id uuid not null references public.profiles(id) on delete cascade, primary key (squad_id, user_id));
create table public.escalas (id bigint generated always as identity primary key, squad_id bigint not null references public.squads(id) on delete cascade, titulo text not null check (length(trim(titulo)) between 2 and 80), data date not null, hora time, obs text check (length(obs) <= 300), created_at timestamptz not null default now());
create table public.escala_pessoas (escala_id bigint not null references public.escalas(id) on delete cascade, user_id uuid not null references public.profiles(id) on delete cascade, funcao text check (length(funcao) <= 40), status text not null default 'pendente' check (status in ('pendente','confirmado','recusado')), respondido_em timestamptz, primary key (escala_id, user_id));
create index on public.squad_membros (user_id); create index on public.escalas (data); create index on public.escalas (squad_id); create index on public.escala_pessoas (user_id);
create table public.team_links (team_id text primary key references public.teams(id), url text not null check (url ~ '^https://chat\.whatsapp\.com/[A-Za-z0-9?=&_/-]{10,120}$'));
alter table public.squads enable row level security; alter table public.squad_membros enable row level security; alter table public.escalas enable row level security; alter table public.escala_pessoas enable row level security; alter table public.team_links enable row level security;
revoke all on public.squads, public.squad_membros, public.escalas, public.escala_pessoas, public.team_links from anon, authenticated;
grant select, insert, update, delete on public.squads, public.squad_membros, public.escalas, public.escala_pessoas, public.team_links to authenticated;
create policy ler on public.squads for select to authenticated using (true);
create policy adm on public.squads for all to authenticated using ((select is_staff())) with check ((select is_staff()));
create policy ler on public.squad_membros for select to authenticated using (user_id = (select auth.uid()));
create policy adm on public.squad_membros for all to authenticated using ((select is_staff())) with check ((select is_staff()));
create policy adm on public.escalas for all to authenticated using ((select is_staff())) with check ((select is_staff()));
create policy ler on public.escalas for select to authenticated using (exists (select 1 from public.escala_pessoas e where e.escala_id = escalas.id and e.user_id = (select auth.uid())));
create policy ler on public.escala_pessoas for select to authenticated using (user_id = (select auth.uid()));
create policy adm on public.escala_pessoas for all to authenticated using ((select is_staff())) with check ((select is_staff()));
-- O link do grupo só aparece pra quem é da equipe.
create policy ler on public.team_links for select to authenticated using (team_id = (select team_id from public.profiles where id = (select auth.uid())));
create policy adm_ler on public.team_links for select to authenticated using ((select is_staff()));
create policy adm on public.team_links for all to authenticated using ((select is_admin())) with check ((select is_admin()));

create function public.responder_escala(p_escala bigint, p_vou boolean) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  update escala_pessoas e set status = case when p_vou then 'confirmado' else 'recusado' end, respondido_em = now() from escalas s
  where e.escala_id = p_escala and e.user_id = auth.uid() and s.id = e.escala_id and s.data >= (now() at time zone 'America/Manaus')::date;
  if not found then raise exception 'nao_encontrada'; end if;
end $$;
create function public.audita_squads() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare v text;
begin
  if auth.uid() is null then return null; end if;
  if tg_table_name = 'squads' then perform auditar('conteudo', case tg_op when 'INSERT' then 'Criou squad' else 'Apagou squad' end, coalesce(new.nome, old.nome));
  elsif tg_table_name = 'escalas' then perform auditar('conteudo', case tg_op when 'INSERT' then 'Criou escala' else 'Apagou escala' end, coalesce(new.titulo, old.titulo) || ' (' || to_char(coalesce(new.data, old.data), 'DD/MM') || ')');
  else perform auditar('conteudo', 'Mudou o grupo de WhatsApp', coalesce(new.team_id, old.team_id)); end if;
  return null;
end $$;
create trigger audita after insert or delete on public.squads for each row execute function audita_squads();
create trigger audita after insert or delete on public.escalas for each row execute function audita_squads();
create trigger audita after insert or update or delete on public.team_links for each row execute function audita_squads();
revoke all on function public.responder_escala(bigint, boolean), public.audita_squads() from public, anon, authenticated; grant execute on function public.responder_escala(bigint, boolean) to authenticated;
commit;
