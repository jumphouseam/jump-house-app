-- O devocional só abre depois do primeiro check-in num culto (sábado, domingo ou encontro especial). Aplicado em 26/12/2026.
create function public.devocional_liberado() returns boolean language sql stable security definer set search_path to 'public' as $$
  select is_staff() or exists (select 1 from checkins where user_id = auth.uid() and kind in ('jump','domingo','evento') and status = 'ok') $$;
revoke all on function public.devocional_liberado() from public, anon, authenticated; grant execute on function public.devocional_liberado() to authenticated;
drop policy devocionais_ler on public.devotionals;
create policy devocionais_ler on public.devotionals for select using ((dev_date <= (now() at time zone 'America/Manaus')::date and (select auth.uid()) is not null and (select devocional_liberado())) or (select is_staff()));
-- submit_devotional ganhou a primeira linha: if not devocional_liberado() then raise exception 'precisa_checkin'; end if;
