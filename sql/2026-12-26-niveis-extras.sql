-- Pontos extras e penalidades + 3 níveis de acesso. NÃO aplicado ainda.
begin;
alter table public.points add column if not exists autor uuid references public.profiles(id) on delete set null;

-- Valores da folha do congresso técnico. Penalidade fica guardada positiva e é lançada negativa.
update public.settings set pontos = '{"extra_grito":50,"extra_organizacao":30,"extra_pontualidade":10,"extra_espirito":50,"extra_limpeza":50,"extra_surpresa":50,"pen_atraso":20,"pen_arbitragem":50,"pen_linguagem":20,"pen_trapaca":100,"pen_escalacao":50}'::jsonb || pontos where id = 1;

create or replace function public.lancar_extra(p_team text, p_chave text) returns bigint
language plpgsql security definer set search_path to 'public' as $$
declare v numeric; r bigint;
begin
  if not is_admin() then raise exception 'apenas admin'; end if;
  if p_chave not in ('extra_grito','extra_organizacao','extra_pontualidade','extra_espirito','extra_limpeza','extra_surpresa','pen_atraso','pen_arbitragem','pen_linguagem','pen_trapaca','pen_escalacao') then raise exception 'item invalido'; end if;
  if not exists (select 1 from teams where id = p_team) then raise exception 'equipe invalida'; end if;
  v := pts(p_chave); if v <= 0 then raise exception 'sem valor'; end if;
  insert into points (user_id, team_id, amount, reason, ref_id, autor)
  values (null, p_team, case when p_chave like 'pen\_%' then -v else v end, p_chave, 'extra', auth.uid()) returning id into r;
  return r;
end $$;

create or replace function public.apagar_extra(p_id bigint) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not is_admin() then raise exception 'apenas admin'; end if;
  delete from points where id = p_id and ref_id = 'extra' and user_id is null;
  if not found then raise exception 'nao encontrado'; end if;
end $$;
revoke all on function public.lancar_extra(text, text), public.apagar_extra(bigint) from public, anon;
grant execute on function public.lancar_extra(text, text), public.apagar_extra(bigint) to authenticated;

-- Níveis: admin (no máximo 3, mexe em pontos), observador (só vê), jovem. Quem é da administração nunca tem equipe.
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.is_cell_leader := old.is_cell_leader;
    if old.team_id is not null then new.team_id := old.team_id; end if;
    if old.invited_by is not null then new.invited_by := old.invited_by; end if;
  end if;
  if old.role = 'admin' and new.role <> 'admin' and old.id = auth.uid() then raise exception 'nao_pode_se_rebaixar'; end if;
  if new.role = 'admin' and old.role <> 'admin' then
    perform pg_advisory_xact_lock(hashtext('limite_admins'));
    if (select count(*) from profiles where role = 'admin') >= 3 then raise exception 'limite_admins'; end if;
  end if;
  if new.role in ('admin', 'observador') then new.team_id := null; new.wants_admin := true; end if;
  return new;
end $$;
commit;
