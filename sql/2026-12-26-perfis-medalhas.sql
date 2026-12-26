-- Perfis, medalhas, líderes de squad e perfil da administração. Aplicado em 26/12/2026.
begin;
alter table public.squad_membros add column lider boolean not null default false;
-- Quem é da administração monta o squad, mas só o administrador geral escolhe o líder (pela função).
revoke insert, update on public.squad_membros from authenticated; grant insert (squad_id, user_id) on public.squad_membros to authenticated;

create table public.medalhas (id bigint generated always as identity primary key, squad_id bigint references public.squads(id) on delete cascade, nome text not null check (length(trim(nome)) between 2 and 40), descricao text check (length(descricao) <= 160), icone text not null check (icone ~ '^[a-z]{2,16}$'), cor text not null check (cor ~ '^#[0-9A-Fa-f]{6}$'), padrao boolean not null default false, created_at timestamptz not null default now());
create unique index medalha_padrao on public.medalhas (squad_id) where padrao;
create table public.medalha_pessoas (medalha_id bigint not null references public.medalhas(id) on delete cascade, user_id uuid not null references public.profiles(id) on delete cascade, dado_por uuid references public.profiles(id) on delete set null, em timestamptz not null default now(), primary key (medalha_id, user_id));
create index on public.medalha_pessoas (user_id); create index on public.medalhas (squad_id);
create table public.perfil_extra (user_id uuid primary key references public.profiles(id) on delete cascade, cargo text check (length(cargo) <= 40), foto text check (length(foto) <= 200), camisa text check (camisa in ('pastores','apostolo')));
alter table public.medalhas enable row level security; alter table public.medalha_pessoas enable row level security; alter table public.perfil_extra enable row level security;
revoke all on public.medalhas, public.medalha_pessoas, public.perfil_extra from anon, authenticated;
grant select, insert, update, delete on public.medalhas to authenticated; grant select on public.medalha_pessoas to authenticated;
create policy ler on public.medalhas for select to authenticated using (true);
create policy adm on public.medalhas for all to authenticated using ((select is_admin())) with check ((select is_admin()));
create policy ler on public.medalha_pessoas for select to authenticated using (user_id = (select auth.uid()) or (select is_staff()));

-- Todo squad nasce com o selo de quem passou pelo treinamento.
create function public.icone_squad(p text) returns text language sql immutable set search_path to 'public' as $$
  select case when p ilike '%m_dia%' then 'camera' when p ilike '%louvor%' then 'musica' when p ilike '%dan_a%' then 'danca' when p ilike '%recep%' then 'aceno' when p ilike '%interce%' then 'chama' when p ilike '%teatro%' then 'mascara' when p ilike '%som%' or p ilike '%luz%' then 'raio' when p ilike '%organiz%' then 'escudo' when p ilike '%cantina%' then 'prato' else 'estrela' end $$;
create function public.selo_do_squad() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  insert into medalhas (squad_id, nome, descricao, icone, cor, padrao) values (new.id, left('Apto a servir: ' || new.nome, 40), left('Passou pelo treinamento de ' || new.nome || ' e está apto a servir.', 160), icone_squad(new.nome), (array['#7A28D2','#2E62F0','#E0457B','#1F9D6B','#F39A1E','#0FA3B1'])[1 + new.id % 6], true); return null;
end $$;
create trigger selo after insert on public.squads for each row execute function selo_do_squad();
insert into public.medalhas (squad_id, nome, descricao, icone, cor, padrao) select id, left('Apto a servir: ' || nome, 40), left('Passou pelo treinamento de ' || nome || ' e está apto a servir.', 160), icone_squad(nome), (array['#7A28D2','#2E62F0','#E0457B','#1F9D6B','#F39A1E','#0FA3B1'])[1 + id % 6], true from public.squads;

create function public.lidera(p_squad bigint) returns boolean language sql stable security definer set search_path to 'public' as $$ select exists (select 1 from squad_membros where squad_id = p_squad and user_id = auth.uid() and lider) $$;
create function public.definir_lider(p_squad bigint, p_user uuid, p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not is_admin() then raise exception 'negado'; end if;
  update squad_membros set lider = p_on where squad_id = p_squad and user_id = p_user and lider is distinct from p_on;
  if found then perform auditar('acessos', case when p_on then 'Colocou como líder de squad' else 'Tirou de líder de squad' end, (select full_name from profiles where id = p_user) || ' (' || (select nome from squads where id = p_squad) || ')'); end if;
end $$;
-- O administrador geral dá qualquer medalha. O líder dá só as do squad dele, pra quem é do squad, e nunca pra si mesmo.
create function public.dar_medalha(p_medalha bigint, p_user uuid, p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $$
declare m medalhas;
begin
  select * into m from medalhas where id = p_medalha; if m.id is null then raise exception 'medalha'; end if;
  if not is_admin() and not coalesce(m.squad_id is not null and lidera(m.squad_id) and p_user <> auth.uid() and exists (select 1 from squad_membros where squad_id = m.squad_id and user_id = p_user), false) then raise exception 'negado'; end if;
  if p_on then insert into medalha_pessoas (medalha_id, user_id, dado_por) values (p_medalha, p_user, auth.uid()) on conflict do nothing;
  else delete from medalha_pessoas where medalha_id = p_medalha and user_id = p_user; end if;
  if found then perform auditar('conteudo', case when p_on then 'Deu medalha' else 'Tirou medalha' end, m.nome || ': ' || coalesce((select full_name from profiles where id = p_user), '')); end if;
end $$;
create function public.definir_cargo(p_user uuid, p_cargo text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not is_admin() then raise exception 'negado'; end if;
  insert into perfil_extra (user_id, cargo) values (p_user, nullif(trim(p_cargo), '')) on conflict (user_id) do update set cargo = excluded.cargo;
  perform auditar('dados', 'Mudou a função no perfil', (select full_name from profiles where id = p_user), null, nullif(trim(p_cargo), ''));
end $$;
-- Camisas do avatar: as especiais são dadas pelo administrador geral. Quem fez o Atualizei New Life (ou o Full) ganha as duas camisas pretas.
create function public.camisas_de(p_user uuid) returns text[] language sql stable security definer set search_path to 'public' as $$
  -- O apóstolo Renê, fundador do Atualizei, tem a jaqueta só dele e tudo do Atualizei.
  select case when exists (select 1 from perfil_extra where user_id = p.id and camisa = 'apostolo') then array['jaqueta','apostolo','newlife','atualizei','bonefull'] else array_remove(array[(select camisa from perfil_extra where user_id = p.id)] || case when p.did_new_life or p.did_full then array['newlife','atualizei'] else '{}'::text[] end || case when p.did_full then array['bonefull'] else '{}'::text[] end, null) end from profiles p where p.id = p_user $$;
create function public.minhas_camisas() returns text[] language sql stable security definer set search_path to 'public' as $$ select coalesce(camisas_de(auth.uid()), '{}') $$;
create function public.definir_camisa(p_user uuid, p_camisa text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not is_admin() then raise exception 'negado'; end if;
  insert into perfil_extra (user_id, camisa) values (p_user, p_camisa) on conflict (user_id) do update set camisa = excluded.camisa;
  perform auditar('dados', 'Mudou a camisa especial', (select full_name from profiles where id = p_user), null, p_camisa);
end $$;
create function public.camisa_de(p_user uuid) returns text language plpgsql stable security definer set search_path to 'public' as $$ begin if not is_staff() then raise exception 'negado'; end if; return (select camisa from perfil_extra where user_id = p_user); end $$;
-- Quem fez o Full ganha também o boné do Full (chave bonefull).
-- Tira do avatar a camisa e o boné que a pessoa não tem direito de usar.
create function public.avatar_valido(p_user uuid, p_avatar jsonb) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select case when coalesce(a ->> 'camisa', '') = 'equipe' then a
    when a ->> 'camisa' = any (array_remove(coalesce(camisas_de(p_user), '{}'), 'bonefull')) then a
    else (coalesce(a, '{}'::jsonb) - 'camisa') || coalesce((select jsonb_build_object('camisa', camisa) from perfil_extra where user_id = p_user and camisa is not null), '{}'::jsonb) end
  from (select case when 'bonefull' = any (coalesce(camisas_de(p_user), '{}')) then p_avatar else p_avatar #- '{acc,bonefull}' end a) x $$;
-- A pastora Larissa ainda não tem conta: quando for aprovada na administração, já entra com o moletom e a função.
create function public.pastora_chegou() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.role in ('admin','observador') and old.role = 'jovem' and new.full_name ilike 'larissa terra nova%' then
    insert into perfil_extra (user_id, cargo, camisa) values (new.id, 'Pastora da rede Jump', 'pastores') on conflict (user_id) do nothing; end if;
  return null;
end $$;
create trigger pastora after update of role on public.profiles for each row execute function pastora_chegou();
-- Foto de perfil visível pra todos: só pra administração. Jovem aparece com o avatar.
create function public.minha_foto(p_caminho text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not is_staff() then raise exception 'negado'; end if;
  if p_caminho is not null and split_part(p_caminho, '/', 1) <> auth.uid()::text then raise exception 'caminho'; end if;
  insert into perfil_extra (user_id, foto) values (auth.uid(), p_caminho) on conflict (user_id) do update set foto = excluded.foto;
end $$;

-- O perfil que abre quando alguém toca num nome. Nada de WhatsApp, idade, sexo ou selfie.
-- Serviço na igreja mostra a fé da pessoa: quem não autorizou esse uso no cadastro só é visto por ela mesma e pela administração.
create function public.ver_perfil(p_id uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare p profiles; mostra boolean; eu uuid := auth.uid();
begin
  if eu is null or not exists (select 1 from profiles where id = eu and (team_id is not null or role in ('admin','observador'))) then raise exception 'negado'; end if;
  select * into p from profiles where id = p_id and full_name is not null and (team_id is not null or role in ('admin','observador')); if p.id is null then return null; end if;
  mostra := p.role in ('admin','observador') or coalesce(p.aut_religioso, false) or p.id = eu or is_staff();
  return jsonb_build_object('id', p.id, 'nome', p.full_name, 'equipe', p.team_id, 'avatar', avatar_valido(p.id, p.avatar), 'adm', p.role in ('admin','observador'), 'bairro', case when p.team_id is not null then p.bairro end, 'escondido', p.role = 'jovem' and not coalesce(p.aut_religioso, false) and (p.id = eu or is_staff()),
    'pontos', case when p.team_id is not null then (select coalesce(sum(amount), 0) from points where user_id = p.id) end,
    'cargo', (select cargo from perfil_extra where user_id = p.id), 'foto', case when p.role in ('admin','observador') then (select foto from perfil_extra where user_id = p.id) end,
    'lider_celula', mostra and coalesce(p.is_cell_leader, false),
    'squads', case when mostra then coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'nome', s.nome, 'icone', s.icone, 'lider', m.lider) order by m.lider desc, s.nome) from squad_membros m join squads s on s.id = m.squad_id where m.user_id = p.id), '[]') else '[]'::jsonb end,
    'medalhas', case when mostra then coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'nome', d.nome, 'descricao', d.descricao, 'icone', d.icone, 'cor', d.cor, 'em', x.em, 'por', q.full_name) order by x.em desc) from medalha_pessoas x join medalhas d on d.id = x.medalha_id left join profiles q on q.id = x.dado_por where x.user_id = p.id), '[]') else '[]'::jsonb end);
end $$;
-- Quem faz a Jump: a administração e os líderes de squad.
create function public.quem_faz() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and (team_id is not null or role in ('admin','observador'))) then raise exception 'negado'; end if;
  return jsonb_build_object(
    'adm', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nome', p.full_name, 'cargo', e.cargo, 'foto', e.foto, 'avatar', avatar_valido(p.id, p.avatar)) order by (e.cargo is null), p.role, p.full_name) from profiles p left join perfil_extra e on e.user_id = p.id where p.role in ('admin','observador') and p.full_name is not null), '[]'),
    'squads', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'nome', s.nome, 'icone', s.icone, 'pessoas', (select count(*) from squad_membros where squad_id = s.id), 'lideres', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nome', p.full_name) order by p.full_name) from squad_membros m join profiles p on p.id = m.user_id where m.squad_id = s.id and m.lider and (p.role in ('admin','observador') or p.aut_religioso)), '[]')) order by s.nome) from squads s), '[]'));
end $$;
-- O que o líder vê: os squads dele, as pessoas e as medalhas do squad.
create function public.meus_squads() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'nome', s.nome, 'icone', s.icone,
    'medalhas', coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'nome', d.nome, 'icone', d.icone, 'cor', d.cor) order by d.padrao desc, d.id) from medalhas d where d.squad_id = s.id), '[]'),
    'pessoas', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nome', p.full_name, 'equipe', p.team_id, 'tem', coalesce((select jsonb_agg(x.medalha_id) from medalha_pessoas x join medalhas d on d.id = x.medalha_id where x.user_id = p.id and d.squad_id = s.id), '[]')) order by p.full_name) from squad_membros o join profiles p on p.id = o.user_id where o.squad_id = s.id and p.id <> auth.uid()), '[]')) order by s.nome), '[]')
  from squads s join squad_membros m on m.squad_id = s.id and m.user_id = auth.uid() and m.lider $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('perfil', 'perfil', false, 3000000, array['image/jpeg','image/png','image/webp']) on conflict do nothing;
create policy perfil_enviar on storage.objects for insert to authenticated with check (bucket_id = 'perfil' and (storage.foldername(name))[1] = (select auth.uid())::text and (select is_staff()));
create policy perfil_ver on storage.objects for select to authenticated using (bucket_id = 'perfil');
create policy perfil_apagar on storage.objects for delete to authenticated using (bucket_id = 'perfil' and (storage.foldername(name))[1] = (select auth.uid())::text);

insert into public.perfil_extra (user_id, cargo) select id, case id when '8c256823-e1fd-48f2-a204-e4749ab15c09' then 'Líder da rede Jump' else 'Administrador do app' end from public.profiles where id in ('cb77e521-fed4-45b5-9adb-56d3a07cc2f1','8c256823-e1fd-48f2-a204-e4749ab15c09') on conflict do nothing;
update public.perfil_extra set camisa = 'pastores' where user_id = '8c256823-e1fd-48f2-a204-e4749ab15c09';
revoke all on function public.pastora_chegou(), public.camisa_de(uuid), public.camisas_de(uuid), public.minhas_camisas(), public.definir_camisa(uuid,text), public.avatar_valido(uuid,jsonb), public.icone_squad(text), public.selo_do_squad(), public.lidera(bigint), public.definir_lider(bigint,uuid,boolean), public.dar_medalha(bigint,uuid,boolean), public.definir_cargo(uuid,text), public.minha_foto(text), public.ver_perfil(uuid), public.quem_faz(), public.meus_squads() from public, anon, authenticated;
grant execute on function public.camisa_de(uuid), public.minhas_camisas(), public.definir_camisa(uuid,text), public.definir_lider(bigint,uuid,boolean), public.dar_medalha(bigint,uuid,boolean), public.definir_cargo(uuid,text), public.minha_foto(text), public.ver_perfil(uuid), public.quem_faz(), public.meus_squads() to authenticated;
commit;
