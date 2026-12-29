-- Inscrição do Acamp: administrador geral marca cota (20) ou completa (40). Até 31/12/2026 pontua. Quem está inscrito não troca de equipe.
create table public.inscricoes_acamp (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  tipo text not null check (tipo in ('cota','completa')), pontos numeric not null default 0,
  marcado_por uuid references public.profiles(id) on delete set null, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.inscricoes_acamp enable row level security;
revoke all on public.inscricoes_acamp from anon, authenticated;
grant select on public.inscricoes_acamp to authenticated;
create policy inscricao_ler on public.inscricoes_acamp for select to authenticated using ((select is_admin()));
alter table public.pedidos_troca add column pedido_por uuid references public.profiles(id) on delete set null;
drop policy troca_ler on public.pedidos_troca;
create policy troca_ler on public.pedidos_troca for select to authenticated using ((select is_admin()));
drop function public.pedir_troca(text, text); drop function public.cancelar_troca();

-- p_promo: pagou até 31/12, então vale os pontos. Sem promo, mantém o que a pessoa já tinha ganhado.
create function public.marcar_inscricao(p_user uuid, p_tipo text, p_promo boolean) returns text language plpgsql security definer set search_path to 'public' as $$
declare p profiles%rowtype; v numeric; antes text;
begin
  if not is_admin() then raise exception 'apenas_admin'; end if;
  select * into p from profiles where id = p_user for update;
  if p.team_id is null or p.role <> 'jovem' then return 'sem_equipe'; end if;
  select tipo into antes from inscricoes_acamp where user_id = p_user;
  if p_tipo is null then
    delete from inscricoes_acamp where user_id = p_user; delete from points where user_id = p_user and reason = 'inscricao';
    perform auditar('pontos', 'Tirou a inscrição do Acamp', p.full_name, antes, null); return 'tirada';
  end if;
  if p_tipo not in ('cota','completa') then return 'tipo_invalido'; end if;
  v := case when p_promo then case p_tipo when 'cota' then 20 else 40 end else coalesce((select pontos from inscricoes_acamp where user_id = p_user), 0) end;
  insert into inscricoes_acamp (user_id, tipo, pontos, marcado_por) values (p_user, p_tipo, v, auth.uid())
    on conflict (user_id) do update set tipo = excluded.tipo, pontos = excluded.pontos, marcado_por = excluded.marcado_por, updated_at = now();
  update points set amount = v where user_id = p_user and reason = 'inscricao' and amount <> v;
  if v > 0 and not exists (select 1 from points where user_id = p_user and reason = 'inscricao') then perform give_points(p_user, v, 'inscricao', 'acamp2027'); end if;
  delete from pedidos_troca where user_id = p_user and status = 'pendente';
  perform auditar('pontos', 'Marcou inscrição do Acamp', p.full_name, antes, p_tipo || ' (+' || v || ')'); return 'ok';
end $$;

create function public.sou_lider_equipe() returns text language sql stable security definer set search_path to 'public' as $$
  select p.team_id from profiles p join perfil_extra e on e.user_id = p.id where p.id = auth.uid() and p.role = 'jovem' and e.cargo = 'Líder de equipe' $$;

-- O líder vê só a própria equipe: quem pode trocar, quem já está inscrito e os pedidos que saíram dela.
create function public.trocas_da_equipe() returns table (id uuid, nome text, inscrito boolean, pedido bigint, para text, status text) language sql stable security definer set search_path to 'public' as $$
  select p.id, p.full_name, exists (select 1 from inscricoes_acamp i where i.user_id = p.id), t.id, t.para, t.status
  from profiles p left join pedidos_troca t on t.user_id = p.id
  where sou_lider_equipe() is not null and p.role = 'jovem' and (p.team_id = sou_lider_equipe() or t.de = sou_lider_equipe())
    and not exists (select 1 from perfil_extra e where e.user_id = p.id and e.cargo = 'Líder de equipe') order by p.full_name $$;

create function public.pedir_troca(p_user uuid, p_para text, p_motivo text default null) returns text language plpgsql security definer set search_path to 'public' as $$
declare eq text := sou_lider_equipe(); p profiles%rowtype; st text;
begin
  if eq is null then return 'so_lider'; end if;
  if not coalesce((select now() <= troca_ate from settings where id = 1), false) then return 'encerrado'; end if;
  select * into p from profiles where id = p_user for update;
  if p.id is null or p.role <> 'jovem' or p.team_id is distinct from eq then return 'outra_equipe'; end if;
  if exists (select 1 from perfil_extra where user_id = p_user and cargo = 'Líder de equipe') then return 'lider'; end if;
  if exists (select 1 from inscricoes_acamp where user_id = p_user) then return 'inscrito'; end if;
  if not exists (select 1 from teams where id = p_para) or p_para = eq then return 'equipe_invalida'; end if;
  insert into pedidos_troca (user_id, de, para, motivo, pedido_por) values (p_user, eq, p_para, nullif(left(trim(p_motivo), 200), ''), auth.uid())
    on conflict (user_id) do nothing returning status into st;
  return case when st is null then 'ja_pediu' else 'enviado' end;
end $$;

create function public.cancelar_troca(p_id bigint) returns void language sql security definer set search_path to 'public' as $$
  delete from pedidos_troca where id = p_id and status = 'pendente' and de = sou_lider_equipe() $$;

create or replace function public.decidir_troca(p_id bigint, p_ok boolean) returns text language plpgsql security definer set search_path to 'public' as $$
declare t pedidos_troca%rowtype; nome text;
begin
  if not is_admin() then raise exception 'apenas_admin'; end if;
  select * into t from pedidos_troca where id = p_id for update;
  if t.id is null or t.status <> 'pendente' then return 'ja_decidido'; end if;
  if p_ok and exists (select 1 from inscricoes_acamp where user_id = t.user_id) then return 'inscrito'; end if;
  if p_ok then update profiles set team_id = t.para where id = t.user_id and team_id is not null;
  else select full_name into nome from profiles where id = t.user_id; perform auditar('dados', 'Recusou a troca de equipe', nome, t.de, t.para); end if;
  update pedidos_troca set status = case when p_ok then 'ok' else 'recusado' end, decidido_por = auth.uid(), decidido_em = now() where id = p_id;
  return 'ok';
end $$;
revoke all on function public.marcar_inscricao(uuid, text, boolean), public.sou_lider_equipe(), public.trocas_da_equipe(), public.pedir_troca(uuid, text, text), public.cancelar_troca(bigint) from public, anon;
grant execute on function public.marcar_inscricao(uuid, text, boolean), public.sou_lider_equipe(), public.trocas_da_equipe(), public.pedir_troca(uuid, text, text), public.cancelar_troca(bigint) to authenticated;
