-- Janela de transferências: o jovem pede a troca pelo app e um administrador geral aprova. Um pedido por pessoa.
alter table public.settings add column if not exists troca_ate timestamptz;
create table public.pedidos_troca (
  id bigint generated always as identity primary key,
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  de text not null, para text not null, motivo text check (length(motivo) <= 200),
  status text not null default 'pendente' check (status in ('pendente','ok','recusado')),
  created_at timestamptz not null default now(), decidido_por uuid references public.profiles(id) on delete set null, decidido_em timestamptz);
alter table public.pedidos_troca enable row level security;
revoke all on public.pedidos_troca from anon, authenticated;
grant select on public.pedidos_troca to authenticated;
create policy troca_ler on public.pedidos_troca for select to authenticated using (user_id = (select auth.uid()) or (select is_admin()));

create function public.pedir_troca(p_para text, p_motivo text default null) returns text language plpgsql security definer set search_path to 'public' as $$
declare eu uuid := auth.uid(); p profiles%rowtype; st text;
begin
  if eu is null then raise exception 'sem_login'; end if;
  select * into p from profiles where id = eu;
  if p.team_id is null or p.role <> 'jovem' then return 'sem_equipe'; end if;
  if not coalesce((select now() <= troca_ate from settings where id = 1), false) then return 'encerrado'; end if;
  if not exists (select 1 from teams where id::text = p_para) then return 'equipe_invalida'; end if;
  if p_para = p.team_id::text then return 'mesma_equipe'; end if;
  if exists (select 1 from perfil_extra where user_id = eu and cargo = 'Líder de equipe') then return 'lider'; end if;
  insert into pedidos_troca (user_id, de, para, motivo) values (eu, p.team_id, p_para, nullif(left(trim(p_motivo), 200), ''))
    on conflict (user_id) do nothing returning status into st;
  return case when st is null then 'ja_pediu' else 'enviado' end;
end $$;

create function public.cancelar_troca() returns void language sql security definer set search_path to 'public' as $$
  delete from pedidos_troca where user_id = auth.uid() and status = 'pendente' $$;

create function public.decidir_troca(p_id bigint, p_ok boolean) returns text language plpgsql security definer set search_path to 'public' as $$
declare t pedidos_troca%rowtype; nome text;
begin
  if not is_admin() then raise exception 'apenas_admin'; end if;
  select * into t from pedidos_troca where id = p_id for update;
  if t.id is null or t.status <> 'pendente' then return 'ja_decidido'; end if;
  if p_ok then update profiles set team_id = t.para where id = t.user_id and team_id is not null; -- os pontos vão junto (gatilho leva_pontos) e entra no histórico
  else select full_name into nome from profiles where id = t.user_id; perform auditar('dados', 'Recusou a troca de equipe', nome, t.de, t.para); end if;
  update pedidos_troca set status = case when p_ok then 'ok' else 'recusado' end, decidido_por = auth.uid(), decidido_em = now() where id = p_id;
  return 'ok';
end $$;
revoke all on function public.pedir_troca(text, text), public.cancelar_troca(), public.decidir_troca(bigint, boolean) from public, anon;
grant execute on function public.pedir_troca(text, text), public.cancelar_troca(), public.decidir_troca(bigint, boolean) to authenticated;
update public.settings set troca_ate = '2026-12-31T23:59:59-04:00' where id = 1;
