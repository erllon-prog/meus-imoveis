-- Rode uma vez no Supabase: SQL Editor > New query > Run.
create table public.imoveis (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  criado_em timestamptz not null default now(),
  etapa text not null default 'Visita',
  dados jsonb not null default '{}',
  fotos text[] not null default '{}'
);
alter table public.imoveis enable row level security;
create policy "so a dona" on public.imoveis for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.imoveis to authenticated;

-- Fotos em bucket privado, cada usuário só na própria pasta.
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', false);
create policy "fotos da dona" on storage.objects for all to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Vitrine: área pública para leitura; só a dona grava, na própria pasta.
insert into storage.buckets (id, name, public) values ('vitrine', 'vitrine', true);
create policy "vitrine da dona" on storage.objects for all to authenticated
  using (bucket_id = 'vitrine' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'vitrine' and (storage.foldername(name))[1] = auth.uid()::text);
