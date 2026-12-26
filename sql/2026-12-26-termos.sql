-- Assinatura dos termos no cadastro e autorização do responsável. NÃO aplicado ainda. Rodar depois de niveis-extras.
begin;
alter table public.profiles add column if not exists aut_status text check (aut_status in ('ok','pendente')), add column if not exists aut_religioso boolean not null default false, add column if not exists aut_checkin boolean not null default false;
create table if not exists public.aceites (
  id bigint generated always as identity primary key, user_id uuid not null references public.profiles(id) on delete cascade,
  quem text not null check (quem in ('jovem','responsavel','admin')), assinatura text not null, relacao text, versao text not null,
  religioso boolean, checkin boolean, created_at timestamptz not null default now());
alter table public.aceites enable row level security;
create policy aceites_ler on public.aceites for select using (user_id = (select auth.uid()) or is_staff());
-- O código do link fica separado: nem a administração lê pela API.
create table if not exists public.links_responsavel (token uuid primary key default gen_random_uuid(), user_id uuid not null unique references public.profiles(id) on delete cascade, created_at timestamptz not null default now());
alter table public.links_responsavel enable row level security;

create or replace function public.protect_profile() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare interno boolean := coalesce(current_setting('jh.aceite', true), '') = '1';
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role; new.is_cell_leader := old.is_cell_leader;
    if old.team_id is not null then new.team_id := old.team_id; end if;
    if old.invited_by is not null then new.invited_by := old.invited_by; end if;
  end if;
  if auth.uid() is not null and not interno then
    new.aut_status := old.aut_status; new.aut_religioso := old.aut_religioso; new.aut_checkin := old.aut_checkin;
    if old.aut_status is not null then new.birth_date := old.birth_date; end if;
  end if;
  if old.role = 'admin' and new.role <> 'admin' and old.id = auth.uid() then raise exception 'nao_pode_se_rebaixar'; end if;
  if new.role = 'admin' and old.role <> 'admin' then
    perform pg_advisory_xact_lock(hashtext('limite_admins'));
    if (select count(*) from profiles where role = 'admin') >= 3 then raise exception 'limite_admins'; end if;
  end if;
  if new.role in ('admin', 'observador') then new.team_id := null; new.wants_admin := true; end if;
  -- Sem termo assinado não entra em equipe, e sem autorização não guarda dado religioso.
  if old.team_id is null and new.team_id is not null and new.aut_status is distinct from 'ok' then raise exception 'sem_autorizacao'; end if;
  if auth.uid() is not null and not new.aut_religioso and new.role = 'jovem' then
    new.in_cell := null; new.celula := null; new.lider_celula_nome := null; new.discipulador := null; new.did_new_life := null; new.did_full := null;
    new.wants_cell_leader := false; new.leads_cell := null; new.cell_bairro := null; new.cell_since := null; new.cell_day := null; new.is_cell_leader := false;
  end if;
  return new;
end $$;

create or replace function public.assinar_termos(p_nome text, p_nasc date, p_religioso boolean, p_checkin boolean, p_versao text, p_resp text default null) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare idade int; st text; tk uuid; hoje date := (now() at time zone 'America/Manaus')::date;
begin
  if auth.uid() is null then raise exception 'sem login'; end if;
  if (select aut_status from profiles where id = auth.uid()) is not null then raise exception 'ja_assinou'; end if;
  if coalesce(length(trim(p_nome)), 0) < 5 or p_nasc is null or p_nasc > hoje or p_nasc < date '1920-01-01' then raise exception 'dados_invalidos'; end if;
  idade := extract(year from age(hoje, p_nasc));
  if idade < 12 then raise exception 'menor_de_12'; end if;
  st := case when idade < 18 then 'pendente' else 'ok' end;
  perform set_config('jh.aceite', '1', true);
  update profiles set full_name = trim(p_nome), birth_date = p_nasc, aut_status = st, aut_religioso = coalesce(p_religioso, false), aut_checkin = coalesce(p_checkin, false), guardian = case when idade < 18 then left(p_resp, 120) end where id = auth.uid();
  perform set_config('jh.aceite', '', true);
  insert into aceites (user_id, quem, assinatura, versao, religioso, checkin) values (auth.uid(), 'jovem', trim(p_nome), left(p_versao, 40), coalesce(p_religioso, false), coalesce(p_checkin, false));
  if st = 'pendente' then insert into links_responsavel (user_id) values (auth.uid()) on conflict (user_id) do update set token = gen_random_uuid(), created_at = now() returning token into tk; end if;
  return jsonb_build_object('status', st, 'token', tk);
end $$;

create or replace function public.meu_link_responsavel() returns uuid language sql stable security definer set search_path to 'public' as $$ select token from links_responsavel where user_id = auth.uid(); $$;

create or replace function public.assinar_sigilo(p_nome text, p_versao text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or coalesce(length(trim(p_nome)), 0) < 5 then raise exception 'dados_invalidos'; end if;
  insert into aceites (user_id, quem, assinatura, versao) values (auth.uid(), 'admin', trim(p_nome), left(p_versao, 40));
end $$;

-- Página do responsável: abre sem login, só com o código do link.
create or replace function public.ver_autorizacao(p_token uuid) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('nome', split_part(p.full_name, ' ', 1), 'religioso', p.aut_religioso, 'checkin', p.aut_checkin) from links_responsavel l join profiles p on p.id = l.user_id where l.token = p_token and p.aut_status = 'pendente';
$$;
create or replace function public.autorizar_menor(p_token uuid, p_nome text, p_relacao text, p_religioso boolean, p_checkin boolean, p_versao text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare u uuid;
begin
  if coalesce(length(trim(p_nome)), 0) < 5 or p_relacao not in ('Mãe','Pai','Responsável legal') then raise exception 'dados_invalidos'; end if;
  delete from links_responsavel where token = p_token returning user_id into u;
  if u is null then raise exception 'link_invalido'; end if;
  perform set_config('jh.aceite', '1', true);
  update profiles set aut_status = 'ok', aut_religioso = aut_religioso and coalesce(p_religioso, false), aut_checkin = coalesce(p_checkin, false) where id = u and aut_status = 'pendente';
  perform set_config('jh.aceite', '', true);
  insert into aceites (user_id, quem, assinatura, relacao, versao, religioso, checkin) values (u, 'responsavel', trim(p_nome), p_relacao, left(p_versao, 40), coalesce(p_religioso, false), coalesce(p_checkin, false));
end $$;

-- Maior de 18 que não marcou o check-in no cadastro pode autorizar depois.
create or replace function public.autorizar_checkin(p_versao text) returns void language plpgsql security definer set search_path to 'public' as $$
declare p profiles%rowtype;
begin
  select * into p from profiles where id = auth.uid();
  if p.aut_status is distinct from 'ok' or p.birth_date > (now() at time zone 'America/Manaus')::date - interval '18 years' then raise exception 'precisa_responsavel'; end if;
  perform set_config('jh.aceite', '1', true); update profiles set aut_checkin = true where id = p.id; perform set_config('jh.aceite', '', true);
  insert into aceites (user_id, quem, assinatura, versao, religioso, checkin) values (p.id, 'jovem', p.full_name, left(p_versao, 40), p.aut_religioso, true);
end $$;

create or replace function public.exige_autorizacao() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if not exists (select 1 from profiles where id = new.user_id and aut_status = 'ok' and (tg_table_name <> 'checkins' or aut_checkin)) then raise exception 'sem_autorizacao'; end if;
  return new;
end $$;
drop trigger if exists exige_aut on public.checkins; create trigger exige_aut before insert on public.checkins for each row execute function exige_autorizacao();
drop trigger if exists exige_aut on public.devotional_answers; create trigger exige_aut before insert on public.devotional_answers for each row execute function exige_autorizacao();

revoke all on function public.assinar_termos(text,date,boolean,boolean,text,text), public.meu_link_responsavel(), public.assinar_sigilo(text,text), public.autorizar_checkin(text), public.ver_autorizacao(uuid), public.autorizar_menor(uuid,text,text,boolean,boolean,text), public.exige_autorizacao() from public, anon;
grant execute on function public.assinar_termos(text,date,boolean,boolean,text,text), public.meu_link_responsavel(), public.assinar_sigilo(text,text), public.autorizar_checkin(text) to authenticated;
grant execute on function public.ver_autorizacao(uuid), public.autorizar_menor(uuid,text,text,boolean,boolean,text) to anon, authenticated;
commit;
