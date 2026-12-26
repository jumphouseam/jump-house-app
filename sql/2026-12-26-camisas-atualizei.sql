-- New Life: só a camisa New Life. Full: camisa Atualizei e o boné. (função camisas_de, já aplicada no banco)
create or replace function public.camisas_de(p_user uuid) returns text[] language sql stable security definer set search_path to 'public' as $function$
  select case when exists (select 1 from perfil_extra where user_id = p.id and camisa = 'apostolo') then array['jaqueta','apostolo','newlife','atualizei','bonefull']
    else array_remove(array[(select camisa from perfil_extra where user_id = p.id)] || case when p.did_new_life then array['newlife'] else '{}'::text[] end || case when p.did_full then array['atualizei','bonefull'] else '{}'::text[] end, null) end from profiles p where p.id = p_user $function$;
