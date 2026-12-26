-- Sexo no cadastro. NÃO aplicado ainda: aplicar antes de publicar o app.
alter table public.profiles add column if not exists sexo text check (sexo in ('feminino','masculino'));
