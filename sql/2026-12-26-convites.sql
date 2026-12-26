-- Convites especiais: um link único por pessoa (apóstolo Renê, Pr. Helcio e Pra. Larissa). Vale uma vez, por 30 dias.
-- O link já libera como Administrador (vê tudo, não mexe em pontos), depois de assinar o termo de sigilo.
begin;
create table public.convites_vip (quem text primary key check (quem in ('rene','helcio','larissa')), codigo text not null unique default replace(gen_random_uuid()::text, '-', ''), criado_em timestamptz not null default now(), vence_em timestamptz not null default now() + interval '30 days', usado_por uuid references public.profiles(id) on delete set null, usado_em timestamptz, email_em timestamptz);
alter table public.convites_vip enable row level security;
revoke all on public.convites_vip from anon, authenticated; grant select on public.convites_vip to authenticated;
create policy ler on public.convites_vip for select to authenticated using ((select is_admin()));
insert into public.convites_vip (quem) values ('rene'), ('helcio'), ('larissa');

-- Mesma proteção de antes. Só o convite especial, dentro da função abaixo, pode mudar o acesso de quem não é administrador geral.
create or replace function public.protect_profile() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare interno boolean := coalesce(current_setting('jh.aceite', true), '') = '1'; convite boolean := coalesce(current_setting('jh.convite', true), '') = '1';
begin
  if auth.uid() is not null and not public.is_admin() then
    if not (convite and new.role = 'observador') then new.role := old.role; end if; new.is_cell_leader := old.is_cell_leader;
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
  if old.team_id is null and new.team_id is not null and new.aut_status is distinct from 'ok' then raise exception 'sem_autorizacao'; end if;
  if auth.uid() is not null and not new.aut_religioso and new.role = 'jovem' then
    new.in_cell := null; new.celula := null; new.lider_celula_nome := null; new.discipulador := null; new.did_new_life := null; new.did_full := null;
    new.wants_cell_leader := false; new.leads_cell := null; new.cell_bairro := null; new.cell_since := null; new.cell_day := null; new.is_cell_leader := false;
  end if;
  return new;
end $$;

-- Só diz de quem é o convite, se ele ainda vale (ou se foi a própria pessoa que usou).
create function public.ver_convite(p_codigo text) returns text language sql stable security definer set search_path to 'public' as $$
  select quem from convites_vip where codigo = p_codigo and ((usado_por is null and usado_em is null and vence_em > now()) or usado_por = auth.uid()) $$;

create function public.aceitar_convite(p_codigo text, p_nome text, p_whats text, p_versao text) returns text language plpgsql security definer set search_path to 'public' as $$
declare c convites_vip; p profiles; dono constant uuid := '8c256823-e1fd-48f2-a204-e4749ab15c09'; eu uuid := auth.uid();
begin
  if eu is null then raise exception 'sem_login'; end if;
  select * into c from convites_vip where codigo = p_codigo for update; select * into p from profiles where id = eu;
  if c.quem is null then raise exception 'convite_invalido'; end if;
  if c.usado_por = eu then return 'ok'; end if;
  if c.usado_em is not null or c.vence_em <= now() then raise exception 'convite_invalido'; end if;
  -- Quem já é da administração só vê a tela, sem gastar o convite de outra pessoa.
  if p.role in ('admin','observador') and not (c.quem = 'helcio' and eu = dono) then return 'so_olhando'; end if;
  if p.team_id is not null then raise exception 'ja_tem_equipe'; end if;
  if p.role = 'jovem' then
    if coalesce(length(trim(p_nome)), 0) < 5 or length(regexp_replace(coalesce(p_whats, ''), '\D', '', 'g')) < 10 then raise exception 'dados_invalidos'; end if;
    insert into aceites (user_id, quem, assinatura, versao) values (eu, 'admin', trim(p_nome), left(p_versao, 40));
    perform set_config('jh.convite', '1', true);
    update profiles set full_name = left(trim(p_nome), 120), whatsapp = left(p_whats, 30), role = 'observador', onboarding_done = true where id = eu;
    perform set_config('jh.convite', '', true);
  end if;
  insert into perfil_extra (user_id, cargo, camisa) values (eu, case c.quem when 'rene' then 'Líder da visão celular M12' when 'larissa' then 'Pastora da rede Jump' else 'Líder da rede Jump' end, case c.quem when 'rene' then 'apostolo' else 'pastores' end)
    on conflict (user_id) do update set cargo = coalesce(perfil_extra.cargo, excluded.cargo), camisa = excluded.camisa;
  update convites_vip set usado_por = eu, usado_em = now() where quem = c.quem;
  perform auditar('acessos', 'Entrou pelo convite especial', (select full_name from profiles where id = eu));
  return 'ok';
end $$;

-- Gera um link novo (e o antigo para de valer).
create function public.novo_convite(p_quem text) returns text language plpgsql security definer set search_path to 'public' as $$
declare n text;
begin
  if not is_admin() then raise exception 'negado'; end if;
  update convites_vip set codigo = replace(gen_random_uuid()::text, '-', ''), criado_em = now(), vence_em = now() + interval '30 days', usado_por = null, usado_em = null, email_em = null where quem = p_quem returning codigo into n;
  perform auditar('acessos', 'Gerou convite especial', p_quem); return n;
end $$;
revoke all on function public.ver_convite(text), public.aceitar_convite(text,text,text,text), public.novo_convite(text) from public, anon, authenticated;
grant execute on function public.ver_convite(text) to anon, authenticated; grant execute on function public.aceitar_convite(text,text,text,text), public.novo_convite(text) to authenticated;
commit;
-- Depois: convite 'sac' (pastor do SAC). Entra como Administrador e na sac_equipe, sem cargo no perfil. Ver migração convite_do_sac.
