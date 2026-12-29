-- Área dos ADMs: check-in, devocional, células e pontos próprios. Nada disso entra em points nem no placar das equipes.
create table public.adm_pontos (id bigint generated always as identity primary key, user_id uuid not null references public.profiles(id) on delete cascade, amount numeric not null, reason text not null check (reason in ('jump','domingo','evento','devocional','celula')), ref_id text not null, created_at timestamptz not null default now(), unique (user_id, reason, ref_id));
create table public.adm_checkins (id bigint generated always as identity primary key, user_id uuid not null references public.profiles(id) on delete cascade, kind text not null check (kind in ('jump','domingo','evento')), event_date date not null, selfie_path text, lat float8, lng float8, lancado_por uuid references public.profiles(id) on delete set null, created_at timestamptz not null default now(), unique (user_id, kind, event_date));
create table public.adm_devocionais (user_id uuid not null references public.profiles(id) on delete cascade, devotional_id bigint not null references public.devotionals(id) on delete cascade, answers jsonb not null, score numeric not null, created_at timestamptz not null default now(), primary key (user_id, devotional_id));
create table public.celulas (id bigint generated always as identity primary key, lider uuid not null unique references public.profiles(id) on delete cascade, nome text not null check (length(trim(nome)) between 2 and 60), dia int not null check (dia between 0 and 6), hora time not null, bairro text not null check (length(trim(bairro)) between 2 and 80), pessoas int not null check (pessoas between 0 and 500), criada_em timestamptz not null default now());
create table public.celula_relatos (id bigint generated always as identity primary key, celula_id bigint not null references public.celulas(id) on delete cascade, semana date not null, foto text not null, presentes int not null check (presentes between 1 and 500), visitantes int not null check (visitantes between 0 and 500), status text not null default 'pendente' check (status in ('pendente','ok','recusado')), decidido_por uuid references public.profiles(id) on delete set null, created_at timestamptz not null default now(), unique (celula_id, semana));
create index on public.adm_pontos (user_id); create index on public.adm_devocionais (devotional_id); create index on public.celula_relatos (status);
alter table public.adm_pontos enable row level security; alter table public.adm_checkins enable row level security; alter table public.adm_devocionais enable row level security; alter table public.celulas enable row level security; alter table public.celula_relatos enable row level security;
revoke all on public.adm_pontos, public.adm_checkins, public.adm_devocionais, public.celulas, public.celula_relatos from anon, authenticated;

create function public.adm_comeca() returns timestamptz language sql immutable as $$ select '2027-01-02 00:00:00-04'::timestamptz $$;
create function public.adm_dar(p_user uuid, p_valor numeric, p_motivo text, p_ref text) returns void language sql security definer set search_path to 'public' as $$
  insert into adm_pontos (user_id, amount, reason, ref_id) select p_user, p_valor, p_motivo, p_ref where p_valor > 0 on conflict do nothing $$;
revoke all on function public.adm_dar(uuid, numeric, text, text) from public, anon, authenticated;

-- Mesmo horário e local dos jovens (settings). Devolve qual culto está aberto agora.
create function public.adm_culto_aberto() returns text language plpgsql stable security definer set search_path to 'public' as $$
declare s settings%rowtype; l timestamp;
begin
  select * into s from settings where id = 1; l := now() at time zone s.timezone;
  if s.evento is not null and now() between (s.evento ->> 'inicio')::timestamptz and (s.evento ->> 'fim')::timestamptz then return 'evento'; end if;
  if extract(dow from l) = s.checkin_weekday and l::time between s.checkin_start and s.checkin_end then return 'jump'; end if;
  if extract(dow from l) = 0 and l::time between s.domingo_inicio and s.domingo_fim then return 'domingo'; end if;
  return null;
end $$;

create function public.adm_checkin(p_lat float8, p_lng float8, p_selfie text) returns text language plpgsql security definer set search_path to 'public' as $$
declare s settings%rowtype; k text; novo bigint; eu uuid := auth.uid(); d date;
begin
  if not is_staff() then raise exception 'negado'; end if;
  if now() < adm_comeca() then return 'ainda_nao'; end if;
  k := adm_culto_aberto(); if k is null then return 'fora_do_horario'; end if;
  select * into s from settings where id = 1; d := (now() at time zone s.timezone)::date;
  if k = 'evento' then if coalesce(dist_m(p_lat, p_lng, (s.evento ->> 'lat')::float8, (s.evento ->> 'lng')::float8), 1e9) > coalesce((s.evento ->> 'raio')::numeric, 300) then return 'fora_do_local'; end if;
  elsif s.church_lat is null or coalesce(dist_m(p_lat, p_lng, s.church_lat, s.church_lng), 1e9) > s.church_radius_m then return 'fora_do_local'; end if;
  if p_selfie is null or split_part(p_selfie, '/', 1) <> eu::text then return 'sem_selfie'; end if;
  insert into adm_checkins (user_id, kind, event_date, selfie_path, lat, lng) values (eu, k, d, p_selfie, p_lat, p_lng) on conflict do nothing returning id into novo;
  if novo is null then return 'ja_fez_hoje'; end if;
  perform adm_dar(eu, pts('presenca_' || k), k, novo::text); return 'ok';
end $$;

-- Quem estava no culto e o celular não deixou: outro administrador geral lança.
create function public.adm_lancar(p_user uuid, p_kind text, p_dia date) returns text language plpgsql security definer set search_path to 'public' as $$
declare novo bigint;
begin
  if not is_admin() or p_user = auth.uid() then raise exception 'negado'; end if;
  if not exists (select 1 from profiles where id = p_user and role in ('admin','observador')) then raise exception 'nao_e_adm'; end if;
  if p_dia > (now() at time zone 'America/Manaus')::date or p_dia < (adm_comeca() at time zone 'America/Manaus')::date or not ((p_kind = 'jump' and extract(dow from p_dia) = 6) or (p_kind = 'domingo' and extract(dow from p_dia) = 0)) then return 'dia_errado'; end if;
  insert into adm_checkins (user_id, kind, event_date, lancado_por) values (p_user, p_kind, p_dia, auth.uid()) on conflict do nothing returning id into novo;
  if novo is null then return 'ja_tem'; end if;
  perform adm_dar(p_user, pts('presenca_' || p_kind), p_kind, novo::text);
  perform auditar('pontos', 'Lançou presença de ADM', (select full_name from profiles where id = p_user)); return 'ok';
end $$;

create function public.adm_devocional(p_dev bigint, p_answers jsonb) returns numeric language plpgsql security definer set search_path to 'public' as $$
declare d devotionals%rowtype; hits int := 0; n int; sc numeric; i int; k int;
begin
  if not is_staff() then raise exception 'negado'; end if;
  if now() < adm_comeca() then raise exception 'ainda_nao'; end if;
  select * into d from devotionals where id = p_dev;
  if d.dev_date is distinct from (now() at time zone 'America/Manaus')::date then raise exception 'so_no_dia'; end if;
  n := jsonb_array_length(d.questions);
  for i in 0 .. n - 1 loop if (p_answers ->> i)::int = (d.questions -> i ->> 'correct')::int then hits := hits + 1; end if; end loop;
  sc := case when n > 0 then round(pts('devocional') * hits / n, 2) else 0 end;
  insert into adm_devocionais values (auth.uid(), p_dev, p_answers, sc) on conflict do nothing; get diagnostics k = row_count;
  if k = 0 then return (select score from adm_devocionais where user_id = auth.uid() and devotional_id = p_dev); end if;
  perform adm_dar(auth.uid(), sc, 'devocional', p_dev::text); return sc;
end $$;

create function public.adm_salvar_celula(p_nome text, p_dia int, p_hora time, p_bairro text, p_pessoas int) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not is_staff() then raise exception 'negado'; end if;
  insert into celulas (lider, nome, dia, hora, bairro, pessoas) values (auth.uid(), trim(p_nome), p_dia, p_hora, trim(p_bairro), p_pessoas)
    on conflict (lider) do update set nome = excluded.nome, dia = excluded.dia, hora = excluded.hora, bairro = excluded.bairro, pessoas = excluded.pessoas;
end $$;
create function public.adm_relatar_celula(p_foto text, p_presentes int, p_visitantes int) returns text language plpgsql security definer set search_path to 'public' as $$
declare c bigint; sem date := date_trunc('week', now() at time zone 'America/Manaus')::date; k int;
begin
  if not is_staff() then raise exception 'negado'; end if;
  if now() < adm_comeca() then return 'ainda_nao'; end if;
  select id into c from celulas where lider = auth.uid(); if c is null then return 'sem_celula'; end if;
  if p_foto is null or split_part(p_foto, '/', 1) <> auth.uid()::text then return 'sem_foto'; end if;
  insert into celula_relatos (celula_id, semana, foto, presentes, visitantes) values (c, sem, p_foto, p_presentes, p_visitantes)
    on conflict (celula_id, semana) do update set foto = excluded.foto, presentes = excluded.presentes, visitantes = excluded.visitantes, status = 'pendente', created_at = now() where celula_relatos.status <> 'ok';
  get diagnostics k = row_count; return case when k = 0 then 'ja_aprovado' else 'enviado' end;
end $$;
create function public.adm_decidir_celula(p_id bigint, p_ok boolean) returns text language plpgsql security definer set search_path to 'public' as $$
declare r celula_relatos%rowtype; l uuid;
begin
  if not is_admin() then raise exception 'negado'; end if;
  select * into r from celula_relatos where id = p_id for update; if r.id is null or r.status <> 'pendente' then return 'ja_decidido'; end if;
  select lider into l from celulas where id = r.celula_id; if l = auth.uid() then return 'propria'; end if;
  update celula_relatos set status = case when p_ok then 'ok' else 'recusado' end, decidido_por = auth.uid() where id = p_id;
  if p_ok then perform adm_dar(l, pts('celula'), 'celula', p_id::text); end if;
  perform auditar('aprovacoes', case when p_ok then 'Aprovou célula de ADM' else 'Recusou célula de ADM' end, (select full_name from profiles where id = l)); return 'ok';
end $$;

-- Líder de squad: só administrador geral escolhe, e só entre os ADMs.
create function public.adm_lider_squad(p_squad bigint, p_user uuid, p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not is_admin() then raise exception 'negado'; end if;
  if not exists (select 1 from profiles where id = p_user and role in ('admin','observador')) then raise exception 'nao_e_adm'; end if;
  if p_on then insert into squad_membros (squad_id, user_id) values (p_squad, p_user) on conflict do nothing; end if;
  perform definir_lider(p_squad, p_user, p_on);
end $$;

-- Tudo que a tela dos ADMs mostra, numa chamada só.
create function public.adm_painel() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare eu uuid := auth.uid(); hj date := (now() at time zone 'America/Manaus')::date; sem date := date_trunc('week', now() at time zone 'America/Manaus')::date; geral boolean := is_admin();
begin
  if not is_staff() then raise exception 'negado'; end if;
  return jsonb_build_object('comeca', adm_comeca(), 'aberto', adm_culto_aberto(),
    'feitos', coalesce((select jsonb_agg(kind) from adm_checkins where user_id = eu and event_date = hj), '[]'),
    'devocional', (select jsonb_build_object('id', d.id, 'titulo', d.title, 'nota', a.score) from devotionals d left join adm_devocionais a on a.devotional_id = d.id and a.user_id = eu where d.dev_date = hj),
    'ranking', coalesce((select jsonb_agg(x order by (x ->> 'pontos')::numeric desc, x ->> 'nome') from (select jsonb_build_object('id', p.id, 'nome', p.full_name, 'avatar', avatar_valido(p.id, p.avatar), 'pontos', coalesce((select sum(amount) from adm_pontos t where t.user_id = p.id), 0)) x from profiles p where p.role in ('admin','observador') and p.full_name is not null) y), '[]'),
    'meus', coalesce((select jsonb_agg(jsonb_build_object('motivo', reason, 'vezes', n, 'total', t) order by t desc) from (select reason, count(*) n, sum(amount) t from adm_pontos where user_id = eu group by reason) z), '[]'),
    'celula', (select to_jsonb(c) || jsonb_build_object('relato', (select jsonb_build_object('status', r.status, 'presentes', r.presentes, 'visitantes', r.visitantes) from celula_relatos r where r.celula_id = c.id and r.semana = sem)) from celulas c where c.lider = eu),
    'celulas', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'nome', c.nome, 'lider', p.full_name, 'dia', c.dia, 'hora', c.hora, 'bairro', c.bairro, 'pessoas', c.pessoas) order by c.nome) from celulas c join profiles p on p.id = c.lider), '[]'),
    'squads', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'nome', s.nome, 'icone', s.icone, 'lideres', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nome', p.full_name) order by p.full_name) from squad_membros m join profiles p on p.id = m.user_id where m.squad_id = s.id and m.lider), '[]')) order by s.nome) from squads s), '[]'),
    'esperando', case when geral then coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'lider', p.full_name, 'minha', p.id = eu, 'nome', c.nome, 'foto', r.foto, 'presentes', r.presentes, 'visitantes', r.visitantes, 'semana', r.semana) order by r.created_at) from celula_relatos r join celulas c on c.id = r.celula_id join profiles p on p.id = c.lider where r.status = 'pendente'), '[]') end);
end $$;

-- Lacinho: só quem está na lista de inclusão pode ligar, e quem liga é a própria pessoa.
alter table public.inclusao add column laco boolean not null default false;
create function public.meu_laco(p_on boolean default null) returns boolean language plpgsql security definer set search_path to 'public' as $$
begin
  if p_on is not null then update inclusao set laco = p_on where user_id = auth.uid(); end if;
  return (select laco from inclusao where user_id = auth.uid());
end $$;
create function public.lacos() returns setof uuid language sql stable security definer set search_path to 'public' as $$
  select i.user_id from inclusao i join profiles p on p.id = i.user_id where i.laco and exists (select 1 from profiles m where m.id = auth.uid() and (m.team_id is not null or m.role in ('admin','observador'))) $$;
do $$ declare f text; begin foreach f in array array['adm_culto_aberto()','adm_checkin(float8,float8,text)','adm_lancar(uuid,text,date)','adm_devocional(bigint,jsonb)','adm_salvar_celula(text,int,time,text,int)','adm_relatar_celula(text,int,int)','adm_decidir_celula(bigint,boolean)','adm_lider_squad(bigint,uuid,boolean)','adm_painel()','meu_laco(boolean)','lacos()'] loop
  execute format('revoke all on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f); end loop; end $$;
