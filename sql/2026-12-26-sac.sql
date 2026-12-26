-- SAC (Sistema de Atendimento ao Coração), anônimo. Aplicado em 26/12/2026.
-- A conversa não guarda quem escreveu. O celular sorteia uma senha, e o banco guarda só o resumo dela.
begin;
create table public.sac_equipe (user_id uuid primary key references public.profiles(id) on delete cascade);
-- Gohan e pastor Helcio recebem desde o começo. O pastor responsável é marcado depois, na aba Admins.
insert into public.sac_equipe select id from public.profiles where id in ('cb77e521-fed4-45b5-9adb-56d3a07cc2f1','8c256823-e1fd-48f2-a204-e4749ab15c09');
create table public.sac_conversas (id uuid primary key default gen_random_uuid(), num bigint generated always as identity, chave_resumo bytea not null unique, espera boolean not null default true, nova boolean not null default false, encerrada boolean not null default false, hora timestamptz not null default date_trunc('hour', now()));
-- Só a hora cheia é guardada, pra ninguém cruzar o minuto da mensagem com o uso do app.
create table public.sac_mensagens (id bigint generated always as identity primary key, conversa_id uuid not null references public.sac_conversas(id) on delete cascade, de text not null check (de in ('jovem','equipe')), texto text not null check (length(trim(texto)) between 1 and 3000), autor uuid references public.profiles(id) on delete set null, hora timestamptz not null default date_trunc('hour', now()), check (de = 'equipe' or autor is null));
create index on public.sac_mensagens (conversa_id, id);
alter table public.sac_equipe enable row level security; alter table public.sac_conversas enable row level security; alter table public.sac_mensagens enable row level security;
-- Ninguém acessa as tabelas direto: só pelas funções abaixo.
revoke all on public.sac_equipe, public.sac_conversas, public.sac_mensagens from anon, authenticated;

create function public.eh_sac() returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from sac_equipe s join profiles p on p.id = s.user_id where s.user_id = auth.uid() and p.role in ('admin','observador')); $$;
create function public.sac_ativo() returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from sac_equipe s join profiles p on p.id = s.user_id where p.role in ('admin','observador')); $$;
create function public.sac_resumo(p_chave text) returns bytea language plpgsql immutable set search_path to 'public' as $$
begin if p_chave is null or p_chave !~ '^[0-9a-f]{64}$' then raise exception 'chave'; end if; return sha256(convert_to(p_chave, 'UTF8')); end $$;

create function public.sac_avisar() returns void language plpgsql security definer set search_path to 'public' as $$
begin
  perform net.http_post(url := 'https://weahjeoseckpsvdmxanf.supabase.co/functions/v1/avisos',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer __ANON__','x-jump-token',(select cron_token from push_config where id = 1)),
    body := jsonb_build_object('acao','sac'), timeout_milliseconds := 20000);
exception when others then null; -- aviso que falha não pode impedir a mensagem
end $$;

create function public.sac_enviar(p_chave text, p_texto text) returns void language plpgsql security definer set search_path to 'public' as $$
declare h bytea := sac_resumo(p_chave); c sac_conversas; agora timestamptz := date_trunc('hour', now());
begin
  if not sac_ativo() then raise exception 'sac_desligado'; end if;
  select * into c from sac_conversas where chave_resumo = h for update;
  if c.id is null then
    if (select count(*) from sac_conversas where hora = agora) >= 150 then raise exception 'muitas'; end if;
    insert into sac_conversas (chave_resumo) values (h) returning * into c;
    perform sac_avisar();
  else
    if (select count(*) from sac_mensagens where conversa_id = c.id and de = 'jovem' and hora = agora) >= 40 then raise exception 'muitas'; end if;
    if not c.espera then perform sac_avisar(); end if;
    update sac_conversas set espera = true, encerrada = false where id = c.id;
  end if;
  insert into sac_mensagens (conversa_id, de, texto) values (c.id, 'jovem', trim(p_texto));
end $$;
create function public.sac_ler(p_chave text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare c sac_conversas;
begin
  update sac_conversas set nova = false where chave_resumo = sac_resumo(p_chave) returning * into c;
  if c.id is null then return null; end if;
  return jsonb_build_object('encerrada', c.encerrada, 'msgs', (select jsonb_agg(jsonb_build_object('id', id, 'de', de, 'texto', texto, 'hora', hora) order by id) from sac_mensagens where conversa_id = c.id));
end $$;
create function public.sac_tem_nova(p_chave text) returns boolean language sql stable security definer set search_path to 'public' as $$ select coalesce((select nova from sac_conversas where chave_resumo = sac_resumo(p_chave)), false); $$;
create function public.sac_apagar(p_chave text) returns void language sql security definer set search_path to 'public' as $$ delete from sac_conversas where chave_resumo = sac_resumo(p_chave); $$;

create function public.sac_lista() returns table (id uuid, num bigint, espera boolean, encerrada boolean, ultima text, hora timestamptz) language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not eh_sac() then raise exception 'negado'; end if;
  return query select c.id, c.num, c.espera, c.encerrada, left(m.texto, 140), m.hora from sac_conversas c cross join lateral (select x.texto, x.hora, x.id from sac_mensagens x where x.conversa_id = c.id order by x.id desc limit 1) m order by c.espera desc, m.id desc limit 300;
end $$;
create function public.sac_conversa(p_id uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin if not eh_sac() then raise exception 'negado'; end if; return (select jsonb_agg(jsonb_build_object('id', m.id, 'de', m.de, 'texto', m.texto, 'hora', m.hora, 'nome', (select p.full_name from profiles p where p.id = m.autor)) order by m.id) from sac_mensagens m where m.conversa_id = p_id); end $$;
create function public.sac_responder(p_id uuid, p_texto text) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not eh_sac() then raise exception 'negado'; end if;
  update sac_conversas set espera = false, nova = true, encerrada = false where id = p_id; if not found then raise exception 'apagada'; end if;
  insert into sac_mensagens (conversa_id, de, texto, autor) values (p_id, 'equipe', trim(p_texto), auth.uid());
end $$;
create function public.sac_encerrar(p_id uuid) returns void language plpgsql security definer set search_path to 'public' as $$
begin if not eh_sac() then raise exception 'negado'; end if; update sac_conversas set encerrada = true, espera = false where id = p_id; end $$;

create function public.sac_quem() returns uuid[] language plpgsql stable security definer set search_path to 'public' as $$
begin if not is_admin() then raise exception 'negado'; end if; return coalesce((select array_agg(user_id) from sac_equipe), '{}'); end $$;
create function public.sac_definir(p_user uuid, p_on boolean) returns void language plpgsql security definer set search_path to 'public' as $$
declare nome text;
begin
  if not is_admin() then raise exception 'negado'; end if;
  select full_name into nome from profiles where id = p_user and role in ('admin','observador'); if not found then raise exception 'precisa_ser_administrador'; end if;
  if p_on then insert into sac_equipe values (p_user) on conflict do nothing; else delete from sac_equipe where user_id = p_user; end if;
  if found then perform auditar('acessos', case when p_on then 'Liberou pra responder o SAC' else 'Tirou do SAC' end, nome); end if;
end $$;
revoke all on function public.eh_sac(), public.sac_ativo(), public.sac_resumo(text), public.sac_avisar(), public.sac_enviar(text,text), public.sac_ler(text), public.sac_tem_nova(text), public.sac_apagar(text), public.sac_lista(), public.sac_conversa(uuid), public.sac_responder(uuid,text), public.sac_encerrar(uuid), public.sac_quem(), public.sac_definir(uuid,boolean) from public, anon, authenticated;
grant execute on function public.sac_ativo(), public.sac_enviar(text,text), public.sac_ler(text), public.sac_tem_nova(text), public.sac_apagar(text) to anon;
grant execute on function public.eh_sac(), public.sac_lista(), public.sac_conversa(uuid), public.sac_responder(uuid,text), public.sac_encerrar(uuid), public.sac_quem(), public.sac_definir(uuid,boolean) to authenticated;
commit;
