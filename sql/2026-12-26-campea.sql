alter table public.settings add column if not exists equipe_campea text references public.teams(id);
