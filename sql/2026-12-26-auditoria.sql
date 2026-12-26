-- Log de auditoria. NÃO aplicado ainda. Rodar por último, depois de zerar e de deixar o pastor como admin.
begin;
create table if not exists public.auditoria (
  id bigint generated always as identity primary key, em timestamptz not null default now(),
  autor uuid, autor_nome text not null, tipo text not null check (tipo in ('pontos','acessos','aprovacoes','dados','conteudo')),
  acao text not null, alvo text, antes text, depois text);
create index if not exists auditoria_em on public.auditoria (id desc);
create table if not exists public.auditores (user_id uuid primary key references public.profiles(id) on delete cascade);
alter table public.auditoria enable row level security; alter table public.auditores enable row level security;
revoke all on public.auditoria, public.auditores from anon, authenticated;
grant select on public.auditoria to authenticated;
-- Só Gohan e pastor Helcio. A lista não muda pelo app.
insert into public.auditores select id from public.profiles where id in ('cb77e521-fed4-45b5-9adb-56d3a07cc2f1','8c256823-e1fd-48f2-a204-e4749ab15c09') on conflict do nothing;

create or replace function public.pode_auditar() returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from auditores a join profiles p on p.id = a.user_id where a.user_id = auth.uid() and p.role = 'admin'); $$;
create policy auditoria_ler on public.auditoria for select to authenticated using ((select pode_auditar()));

create or replace function public.auditar(p_tipo text, p_acao text, p_alvo text default null, p_antes text default null, p_depois text default null, p_autor uuid default null) returns void
language plpgsql security definer set search_path to 'public' as $$
declare a uuid := coalesce(auth.uid(), p_autor);
begin
  insert into auditoria (autor, autor_nome, tipo, acao, alvo, antes, depois)
  values (a, coalesce((select full_name from profiles where id = a), case when a is null then 'Sistema' else 'Sem nome' end), p_tipo, p_acao, left(p_alvo, 160), left(p_antes, 300), left(p_depois, 300));
end $$;

create or replace function public.audita_mudanca() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare k text; nomes jsonb := '{"admin":"Administrador geral","observador":"Administrador","jovem":"Jovem","lider_equipe":"Líder de equipe"}';
begin
  if tg_table_name = 'points' then
    if tg_op = 'INSERT' and new.ref_id = 'extra' then perform auditar('pontos', case when new.amount < 0 then 'Aplicou penalidade' else 'Lançou pontos extras' end, new.team_id, null, new.reason || '|' || new.amount);
    elsif tg_op = 'DELETE' and old.ref_id = 'extra' then perform auditar('pontos', case when old.amount < 0 then 'Apagou penalidade' else 'Apagou pontos extras' end, old.team_id, old.reason || '|' || old.amount, null);
    elsif tg_op = 'DELETE' and old.reason <> 'prova' and auth.uid() is not null and is_staff() then perform auditar('pontos', 'Apagou pontos', old.team_id, old.reason || '|' || old.amount, null);
    elsif tg_op = 'UPDATE' and new.amount is distinct from old.amount then perform auditar('pontos', 'Mudou pontos', new.team_id, old.reason || '|' || old.amount, new.reason || '|' || new.amount); end if;
  elsif tg_table_name = 'provas' then
    if tg_op = 'INSERT' then perform auditar('pontos', 'Lançou resultado', new.title, null, new.resultado::text);
    elsif tg_op = 'DELETE' then perform auditar('pontos', 'Apagou resultado', old.title, old.resultado::text, null);
    elsif new.resultado is distinct from old.resultado then perform auditar('pontos', 'Corrigiu resultado', new.title, old.resultado::text, new.resultado::text); end if;
  elsif tg_table_name = 'settings' then
    for k in select jsonb_object_keys(new.pontos || old.pontos) loop
      if (new.pontos -> k) is distinct from (old.pontos -> k) then perform auditar('pontos', 'Mudou valor da pontuação', k, old.pontos ->> k, new.pontos ->> k); end if;
    end loop;
    if (new.church_lat, new.church_lng, new.church_radius_m) is distinct from (old.church_lat, old.church_lng, old.church_radius_m) then perform auditar('conteudo', 'Mudou o local do check-in', null, old.church_lat || ', ' || old.church_lng, new.church_lat || ', ' || new.church_lng); end if;
    if new.evento is distinct from old.evento then perform auditar('conteudo', case when new.evento is null then 'Fechou check-in especial' else 'Abriu check-in especial' end, coalesce(new.evento, old.evento) ->> 'nome'); end if;
  elsif tg_table_name = 'profiles' then
    if new.role is distinct from old.role then perform auditar('acessos', 'Mudou o acesso', new.full_name, nomes ->> old.role, nomes ->> new.role); end if;
    if new.is_cell_leader is distinct from old.is_cell_leader then perform auditar('aprovacoes', case when new.is_cell_leader then 'Aprovou como líder de célula' else 'Tirou de líder de célula' end, new.full_name); end if;
    if auth.uid() is distinct from new.id and auth.uid() is not null then
      if old.wants_admin and not new.wants_admin then perform auditar('acessos', 'Recusou pedido de acesso', new.full_name); end if;
      if new.team_id is distinct from old.team_id and new.role = old.role then perform auditar('dados', 'Mudou a equipe', new.full_name, old.team_id, new.team_id); end if;
      if (new.full_name, new.whatsapp, new.bairro, new.birth_date) is distinct from (old.full_name, old.whatsapp, old.bairro, old.birth_date) then perform auditar('dados', 'Editou o cadastro', new.full_name); end if;
    end if;
  elsif tg_table_name = 'checkins' then
    if new.status is distinct from old.status then perform auditar('aprovacoes', case new.status when 'ok' then 'Aprovou célula' when 'rejeitado' then 'Recusou célula' else 'Voltou célula pra análise' end, (select full_name from profiles where id = new.user_id)); end if;
  elsif tg_table_name = 'devotionals' then
    if auth.uid() is not null then perform auditar('conteudo', case tg_op when 'INSERT' then 'Criou devocional' when 'DELETE' then 'Apagou devocional' else 'Editou devocional' end, coalesce(new.title, old.title) || ' (' || to_char(coalesce(new.dev_date, old.dev_date), 'DD/MM') || ')'); end if;
  elsif tg_table_name = 'eventos' then
    perform auditar('conteudo', case tg_op when 'INSERT' then 'Criou evento' when 'DELETE' then 'Apagou evento' else 'Editou evento' end, coalesce(new.titulo, old.titulo));
  elsif tg_table_name = 'push_log' then
    if new.sent_by is not null then perform auditar('conteudo', 'Enviou aviso', new.title, null, new.body, new.sent_by); end if;
  end if;
  return null;
end $$;
create trigger audita after insert or update or delete on public.points for each row execute function audita_mudanca();
create trigger audita after insert or update or delete on public.provas for each row execute function audita_mudanca();
create trigger audita after update on public.settings for each row execute function audita_mudanca();
create trigger audita after update on public.profiles for each row execute function audita_mudanca();
create trigger audita after update on public.checkins for each row execute function audita_mudanca();
create trigger audita after insert or update or delete on public.devotionals for each row execute function audita_mudanca();
create trigger audita after insert or update or delete on public.eventos for each row execute function audita_mudanca();
create trigger audita after insert on public.push_log for each row execute function audita_mudanca();

create or replace function public.registrar_download(p_linhas int) returns void language plpgsql security definer set search_path to 'public' as $$
begin if not is_staff() then raise exception 'apenas administração'; end if; perform auditar('dados', 'Baixou a planilha dos jovens', p_linhas || ' cadastros'); end $$;
-- auditar() é interna: ninguém escreve no histórico direto pela API.
revoke all on function public.auditar(text,text,text,text,text,uuid), public.audita_mudanca(), public.pode_auditar(), public.registrar_download(int) from public, anon, authenticated;
grant execute on function public.pode_auditar(), public.registrar_download(int) to authenticated;
commit;
