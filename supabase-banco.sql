-- =====================================================================
-- JUMP HOUSE APP · Banco de dados v1
-- Cole tudo no Supabase: SQL Editor -> New query -> Run
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- CONFIGURAÇÕES (local da igreja, horário do check-in) ----------
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  church_lat double precision,          -- preencher depois (MIR Sede)
  church_lng double precision,
  church_radius_m int not null default 300,
  checkin_weekday int not null default 6,   -- 6 = sábado
  checkin_start time not null default '19:00',
  checkin_end time not null default '22:30',
  timezone text not null default 'America/Manaus',
  camp_start date not null default '2027-03-19'
);
insert into public.settings (id) values (1) on conflict do nothing;

-- ---------- EQUIPES ----------
create table if not exists public.teams (
  id text primary key,
  name text not null,
  color text not null
);
insert into public.teams (id, name, color) values
  ('aguia', 'Águia', '#2E62F0'),
  ('onca', 'Onça', '#F39A1E'),
  ('jacare', 'Jacaré', '#5E8F30'),
  ('camaleao', 'Camaleão', '#A6E02E')
on conflict (id) do nothing;

-- ---------- PERFIS ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  whatsapp text,
  birth_date date,
  bairro text,
  team_id text references public.teams (id),
  celula text,
  lider_celula_nome text,
  discipulador text,
  did_new_life boolean,
  did_full boolean,
  wants_cell_leader boolean default false,     -- o que a pessoa declarou
  is_cell_leader boolean not null default false, -- só o admin aprova
  cell_bairro text,
  cell_since text,
  cell_day text,
  guardian text,                                -- responsável (menores de 18)
  invite_code text unique default lower(substr(md5(gen_random_uuid()::text), 1, 8)),
  invited_by uuid references public.profiles (id),
  role text not null default 'jovem' check (role in ('jovem', 'lider_equipe', 'admin')),
  avatar jsonb default '{}'::jsonb,
  selfie_path text,
  onboarding_done boolean not null default false,
  created_at timestamptz not null default now()
);

-- cria o perfil automaticamente quando alguém faz login pela 1ª vez
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- PONTOS (livro-caixa: cada ponto é uma linha) ----------
create table if not exists public.points (
  id bigserial primary key,
  user_id uuid references public.profiles (id) on delete cascade,  -- nulo = ponto só da equipe (provas)
  team_id text references public.teams (id),
  amount numeric(6,2) not null,
  reason text not null,
  ref_id text,
  created_at timestamptz not null default now()
);
create index if not exists points_user_idx on public.points (user_id);
create index if not exists points_team_idx on public.points (team_id);

-- dá pontos pra um usuário (equipe vem do perfil)
create or replace function public.give_points(p_user uuid, p_amount numeric, p_reason text, p_ref text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_user is null then return; end if;
  insert into points (user_id, team_id, amount, reason, ref_id)
  select p_user, team_id, p_amount, p_reason, p_ref from profiles where id = p_user;
end $$;

-- ---------- CHECK-INS (Jump House e célula) ----------
create table if not exists public.checkins (
  id bigserial primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('jump', 'celula')),
  event_date date not null,
  selfie_path text,
  lat double precision,
  lng double precision,
  status text not null default 'ok' check (status in ('ok', 'pendente', 'rejeitado')),
  created_at timestamptz not null default now(),
  unique (user_id, kind, event_date)
);

-- distância em metros entre dois pontos
create or replace function public.dist_m(lat1 float8, lng1 float8, lat2 float8, lng2 float8)
returns float8 language sql immutable as $$
  select 6371000 * 2 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)));
$$;

-- pontos da rede de convites (até a 3ª geração)
create or replace function public.reward_network(p_user uuid, p_first boolean, p_ref text)
returns void language plpgsql security definer set search_path = public as $$
declare
  g1 uuid; g2 uuid; g3 uuid;
begin
  select invited_by into g1 from profiles where id = p_user;
  select invited_by into g2 from profiles where id = g1;
  select invited_by into g3 from profiles where id = g2;
  if p_first then
    perform give_points(g1, 15, 'nova_vida_g1', p_ref);
    perform give_points(g2, 3, 'nova_vida_g2', p_ref);
    perform give_points(g3, 2, 'nova_vida_g3', p_ref);
  else
    perform give_points(g1, 5, 'presenca_g1', p_ref);
    perform give_points(g2, 2, 'presenca_g2', p_ref);
    perform give_points(g3, 1, 'presenca_g3', p_ref);
  end if;
end $$;

-- CHECK-IN DA JUMP HOUSE: o app chama esta função; ela valida dia, horário e local
create or replace function public.checkin_jump(p_lat float8, p_lng float8, p_selfie text)
returns text language plpgsql security definer set search_path = public as $$
declare
  s settings%rowtype;
  local_now timestamp;
  first_time boolean;
  new_id bigint;
begin
  select * into s from settings where id = 1;
  local_now := now() at time zone s.timezone;
  if extract(dow from local_now) <> s.checkin_weekday
     or local_now::time < s.checkin_start or local_now::time > s.checkin_end then
    return 'fora_do_horario';
  end if;
  if s.church_lat is null then return 'local_nao_configurado'; end if;
  if dist_m(p_lat, p_lng, s.church_lat, s.church_lng) > s.church_radius_m then
    return 'fora_do_local';
  end if;
  if p_selfie is null then return 'sem_selfie'; end if;
  select not exists (select 1 from checkins where user_id = auth.uid() and kind = 'jump') into first_time;
  insert into checkins (user_id, kind, event_date, selfie_path, lat, lng)
  values (auth.uid(), 'jump', local_now::date, p_selfie, p_lat, p_lng)
  on conflict (user_id, kind, event_date) do nothing
  returning id into new_id;
  if new_id is null then return 'ja_fez_hoje'; end if;
  perform give_points(auth.uid(), 10, 'presenca_jump', new_id::text);
  perform reward_network(auth.uid(), first_time, new_id::text);
  return 'ok';
end $$;

-- CÉLULA: o líder envia, o admin aprova e só então pontua (+20, 1 por semana)
create or replace function public.checkin_celula(p_lat float8, p_lng float8, p_selfie text)
returns text language plpgsql security definer set search_path = public as $$
declare
  ok_leader boolean;
  wk date := date_trunc('week', now() at time zone 'America/Manaus')::date;
begin
  select is_cell_leader into ok_leader from profiles where id = auth.uid();
  if not coalesce(ok_leader, false) then return 'nao_e_lider'; end if;
  insert into checkins (user_id, kind, event_date, selfie_path, lat, lng, status)
  values (auth.uid(), 'celula', wk, p_selfie, p_lat, p_lng, 'pendente')
  on conflict (user_id, kind, event_date) do nothing;
  return 'enviado_para_aprovacao';
end $$;

create or replace function public.approve_celula(p_checkin bigint, p_ok boolean)
returns void language plpgsql security definer set search_path = public as $$
declare c checkins%rowtype;
begin
  if not is_admin() then raise exception 'apenas admin'; end if;
  select * into c from checkins where id = p_checkin and kind = 'celula' and status = 'pendente';
  if not found then return; end if;
  update checkins set status = case when p_ok then 'ok' else 'rejeitado' end where id = p_checkin;
  if p_ok then perform give_points(c.user_id, 20, 'celula', p_checkin::text); end if;
end $$;

-- ---------- PROVAS (pontos só da equipe) ----------
create table if not exists public.provas (
  id bigserial primary key,
  title text not null,
  description text,
  prova_date date,
  max_points int,
  created_at timestamptz not null default now()
);
create or replace function public.score_prova(p_prova bigint, p_team text, p_amount numeric)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'apenas admin'; end if;
  insert into points (user_id, team_id, amount, reason, ref_id)
  values (null, p_team, p_amount, 'prova', p_prova::text);
end $$;

-- ---------- DEVOCIONAIS (4 perguntas de 0,25 · só no dia) ----------
create table if not exists public.devotionals (
  id bigserial primary key,
  dev_date date unique not null,
  title text not null,
  verse_ref text,
  verse_text text,
  body text,
  challenge text,
  questions jsonb not null default '[]'::jsonb   -- [{"q":"...","options":["a","b","c"],"correct":1}, ...]
);
create table if not exists public.devotional_answers (
  user_id uuid references public.profiles (id) on delete cascade,
  devotional_id bigint references public.devotionals (id) on delete cascade,
  answers jsonb,
  score numeric(4,2),
  created_at timestamptz not null default now(),
  primary key (user_id, devotional_id)
);
create or replace function public.submit_devotional(p_dev bigint, p_answers jsonb)
returns numeric language plpgsql security definer set search_path = public as $$
declare d devotionals%rowtype; sc numeric := 0; i int;
begin
  select * into d from devotionals where id = p_dev;
  if d.dev_date <> (now() at time zone 'America/Manaus')::date then raise exception 'so_no_dia'; end if;
  for i in 0 .. jsonb_array_length(d.questions) - 1 loop
    if (p_answers ->> i)::int = (d.questions -> i ->> 'correct')::int then sc := sc + 0.25; end if;
  end loop;
  insert into devotional_answers (user_id, devotional_id, answers, score)
  values (auth.uid(), p_dev, p_answers, sc);   -- erro se já respondeu (uma tentativa)
  if sc > 0 then perform give_points(auth.uid(), sc, 'devocional', p_dev::text); end if;
  return sc;
end $$;

-- ---------- RANKINGS (só dados públicos) ----------
create or replace view public.profiles_public as
  select id, full_name, bairro, team_id, avatar, is_cell_leader, invite_code
  from public.profiles;

create or replace view public.ranking_individual as
  select p.id, p.full_name, p.bairro, p.team_id, p.avatar,
         coalesce(sum(pt.amount), 0) as total
  from public.profiles p
  left join public.points pt on pt.user_id = p.id
  group by p.id;

create or replace view public.ranking_equipes as
  select t.id, t.name, t.color, coalesce(sum(pt.amount), 0) as total
  from public.teams t
  left join public.points pt on pt.team_id = t.id
  group by t.id;

create or replace view public.aniversariantes_hoje as
  select id, full_name, team_id from public.profiles
  where birth_date is not null
    and to_char(birth_date, 'MM-DD') = to_char(now() at time zone 'America/Manaus', 'MM-DD');

-- ---------- SEGURANÇA (RLS) ----------
alter table public.profiles enable row level security;
alter table public.points enable row level security;
alter table public.checkins enable row level security;
alter table public.provas enable row level security;
alter table public.devotionals enable row level security;
alter table public.devotional_answers enable row level security;
alter table public.teams enable row level security;
alter table public.settings enable row level security;

-- perfil completo: só a própria pessoa e os admins
drop policy if exists "perfil_proprio_ler" on public.profiles;
create policy "perfil_proprio_ler" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "perfil_proprio_editar" on public.profiles;
create policy "perfil_proprio_editar" on public.profiles for update using (id = auth.uid() or public.is_admin());

-- impede o próprio jovem de se promover a admin/líder ou trocar de equipe depois
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.role := old.role;
    new.is_cell_leader := old.is_cell_leader;
    if old.team_id is not null then new.team_id := old.team_id; end if;
    if old.invited_by is not null then new.invited_by := old.invited_by; end if;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile_trg on public.profiles;
create trigger protect_profile_trg before update on public.profiles
  for each row execute function public.protect_profile();

drop policy if exists "pontos_ler" on public.points;
create policy "pontos_ler" on public.points for select using (auth.role() = 'authenticated');
drop policy if exists "checkins_proprios" on public.checkins;
create policy "checkins_proprios" on public.checkins for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "provas_ler" on public.provas;
create policy "provas_ler" on public.provas for select using (true);
drop policy if exists "provas_admin" on public.provas;
create policy "provas_admin" on public.provas for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "devocionais_ler" on public.devotionals;
create policy "devocionais_ler" on public.devotionals for select using (dev_date <= (now() at time zone 'America/Manaus')::date or public.is_admin());
drop policy if exists "devocionais_admin" on public.devotionals;
create policy "devocionais_admin" on public.devotionals for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "respostas_proprias" on public.devotional_answers;
create policy "respostas_proprias" on public.devotional_answers for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "equipes_ler" on public.teams;
create policy "equipes_ler" on public.teams for select using (true);
drop policy if exists "config_ler" on public.settings;
create policy "config_ler" on public.settings for select using (true);
drop policy if exists "config_admin" on public.settings;
create policy "config_admin" on public.settings for update using (public.is_admin());

revoke all on public.profiles_public, public.ranking_individual, public.ranking_equipes, public.aniversariantes_hoje from anon;
grant select on public.profiles_public, public.ranking_individual, public.ranking_equipes, public.aniversariantes_hoje to authenticated;

-- ---------- FOTOS (selfies privadas: só a pessoa e os admins veem) ----------
insert into storage.buckets (id, name, public) values ('selfies', 'selfies', false)
on conflict (id) do nothing;
drop policy if exists "selfie_enviar" on storage.objects;
create policy "selfie_enviar" on storage.objects for insert to authenticated
  with check (bucket_id = 'selfies' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "selfie_ver" on storage.objects;
create policy "selfie_ver" on storage.objects for select to authenticated
  using (bucket_id = 'selfies' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- =====================================================================
-- FIM. Depois de rodar, transforme a sua conta em admin (troque o e-mail):
-- update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'SEU_EMAIL@gmail.com');
-- =====================================================================
