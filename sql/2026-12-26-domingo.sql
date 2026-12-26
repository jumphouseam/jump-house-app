-- Check-in do culto de domingo: 17h às 19h, no mesmo local do sábado, 5 pontos.
alter table public.settings add column if not exists domingo_inicio time default '17:00', add column if not exists domingo_fim time default '19:00';
update public.settings set pontos = '{"presenca_domingo":5}'::jsonb || pontos where id = 1;
alter table public.checkins drop constraint checkins_kind_check, add constraint checkins_kind_check check (kind in ('jump','celula','evento','domingo'));
create or replace function public.checkin_jump(p_lat double precision, p_lng double precision, p_selfie text) returns text
language plpgsql security definer set search_path to 'public' as $$
declare s settings%rowtype; local_now timestamp; first_time boolean; new_id bigint; ev boolean; dom boolean;
begin
  if not exists (select 1 from profiles where id = auth.uid() and team_id is not null) then return 'sem_equipe'; end if;
  select * into s from settings where id = 1;
  local_now := now() at time zone s.timezone;
  ev := coalesce(s.evento is not null and now() between (s.evento ->> 'inicio')::timestamptz and (s.evento ->> 'fim')::timestamptz, false);
  if ev then
    if coalesce(dist_m(p_lat, p_lng, (s.evento ->> 'lat')::float8, (s.evento ->> 'lng')::float8), 1e9) > coalesce((s.evento ->> 'raio')::numeric, 300) then return 'fora_do_local_evento'; end if;
    if p_selfie is null then return 'sem_selfie'; end if;
    insert into checkins (user_id, kind, event_date, selfie_path, lat, lng) values (auth.uid(), 'evento', local_now::date, p_selfie, p_lat, p_lng)
    on conflict (user_id, kind, event_date) do nothing returning id into new_id;
    if new_id is null then return 'ja_fez_hoje'; end if;
    perform give_points(auth.uid(), pts('presenca_evento'), 'presenca_evento', new_id::text);
    return 'ok';
  end if;
  dom := coalesce(extract(dow from local_now) = 0 and local_now::time between s.domingo_inicio and s.domingo_fim, false);
  if not dom and (extract(dow from local_now) <> s.checkin_weekday or local_now::time < s.checkin_start or local_now::time > s.checkin_end) then return 'fora_do_horario'; end if;
  if s.church_lat is null then return 'local_nao_configurado'; end if;
  if coalesce(dist_m(p_lat, p_lng, s.church_lat, s.church_lng), 1e9) > s.church_radius_m then return 'fora_do_local'; end if;
  if p_selfie is null then return 'sem_selfie'; end if;
  if dom then
    insert into checkins (user_id, kind, event_date, selfie_path, lat, lng) values (auth.uid(), 'domingo', local_now::date, p_selfie, p_lat, p_lng)
    on conflict (user_id, kind, event_date) do nothing returning id into new_id;
    if new_id is null then return 'ja_fez_hoje'; end if;
    perform give_points(auth.uid(), pts('presenca_domingo'), 'presenca_domingo', new_id::text);
    return 'ok';
  end if;
  select not exists (select 1 from checkins where user_id = auth.uid() and kind = 'jump') into first_time;
  insert into checkins (user_id, kind, event_date, selfie_path, lat, lng) values (auth.uid(), 'jump', local_now::date, p_selfie, p_lat, p_lng)
  on conflict (user_id, kind, event_date) do nothing returning id into new_id;
  if new_id is null then return 'ja_fez_hoje'; end if;
  perform give_points(auth.uid(), pts('presenca_jump'), 'presenca_jump', new_id::text);
  perform reward_network(auth.uid(), first_time, new_id::text);
  return 'ok';
end $$;
