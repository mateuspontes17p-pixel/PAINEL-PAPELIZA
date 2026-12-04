-- Aparência das vitrines (modelo Aurora) por loja.
-- PENDENTE: aplicar somente com autorização. Instalação aditiva: não altera stores, catálogo nem fotos.
-- Reversão: database/storefront-settings-rollback.sql
begin;
create table public.storefront_settings (
  store_id uuid primary key references public.stores(id),
  template text not null default 'aurora' check (template in ('aurora')),
  draft jsonb not null default '{}'::jsonb check (jsonb_typeof(draft)='object' and pg_column_size(draft)<=32768),
  published jsonb check (published is null or (jsonb_typeof(published)='object' and pg_column_size(published)<=32768)),
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
create trigger storefront_settings_updated before update on public.storefront_settings
  for each row execute function private.catalog_touch();
alter table public.storefront_settings enable row level security;
revoke all on public.storefront_settings from public,anon,authenticated;
-- Visitante lê apenas a versão publicada (rascunho nunca é público).
grant select (store_id,template,published,published_at) on public.storefront_settings to anon;
grant select,insert,update on public.storefront_settings to authenticated;
create policy storefront_public_read on public.storefront_settings for select to anon using (published is not null);
create policy storefront_admin_read on public.storefront_settings for select to authenticated
  using (store_id in (select public.authorized_store_ids()));
create policy storefront_admin_insert on public.storefront_settings for insert to authenticated
  with check (store_id in (select public.authorized_store_ids()));
create policy storefront_admin_update on public.storefront_settings for update to authenticated
  using (store_id in (select public.authorized_store_ids()))
  with check (store_id in (select public.authorized_store_ids()));
notify pgrst,'reload schema';
commit;
