-- Menor de idade entra na hora e tem 7 dias pro responsável assinar. Depois disso, trava até a assinatura.
alter table public.profiles add column if not exists aut_prazo timestamptz;
create or replace function public.aut_vale(p profiles) returns boolean language sql stable set search_path to 'public' as $f$
  select coalesce(p.aut_status = 'ok' or (p.aut_status = 'pendente' and p.aut_prazo > now()), false) $f$;
do $m$
declare d text; n text;
begin
  select pg_get_functiondef('public.assinar_termos'::regproc) into d;
  n := replace(d, 'aut_status = st, ', 'aut_status = st, aut_prazo = case when idade < 18 then now() + interval ''7 days'' end, ');
  if n = d then raise exception 'assinar_termos'; end if; execute n;
  select pg_get_functiondef('public.autorizar_menor'::regproc) into d;
  n := replace(d, 'set aut_status = ''ok'', ', 'set aut_status = ''ok'', aut_prazo = null, ');
  if n = d then raise exception 'autorizar_menor'; end if; execute n;
  select pg_get_functiondef('public.protect_profile'::regproc) into d;
  n := replace(d, 'new.aut_status := old.aut_status; ', 'new.aut_status := old.aut_status; new.aut_prazo := old.aut_prazo; ');
  if n = d then raise exception 'protect 1'; end if; d := n;
  n := replace(d, 'new.aut_status is distinct from ''ok''', 'not aut_vale(new)');
  if n = d then raise exception 'protect 2'; end if; execute n;
  select pg_get_functiondef('public.exige_autorizacao'::regproc) into d;
  n := replace(d, 'from profiles where id = new.user_id and aut_status = ''ok'' and (tg_table_name <> ''checkins'' or aut_checkin)', 'from profiles p where p.id = new.user_id and aut_vale(p) and (tg_table_name <> ''checkins'' or p.aut_checkin)');
  if n = d then raise exception 'exige'; end if; execute n;
end $m$;
