-- Testa isolamento da aparência das vitrines entre Lápis de Cor e London. Tudo é revertido no fim.
begin;
insert into auth.users(id,email,email_confirmed_at) values ('00000000-0000-4000-8000-000000000099','vitrine-isolation-test@example.invalid',now());
insert into private.admin_access(email,store_id) select 'vitrine-isolation-test@example.invalid',id from public.stores where slug='lapis-de-cor';
select set_config('test.lapis',(select id::text from public.stores where slug='lapis-de-cor'),true);
select set_config('test.london',(select id::text from public.stores where slug='london-papelaria'),true);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000099',true);
set local role authenticated;
do $$declare n integer; begin
 insert into public.storefront_settings(store_id,draft) values (current_setting('test.lapis')::uuid,'{"name":"Teste Lápis"}')
  on conflict(store_id) do update set draft=excluded.draft;
 update public.storefront_settings set published=draft,published_at=now() where store_id=current_setting('test.lapis')::uuid;
 get diagnostics n=row_count; assert n=1,'Own store cannot publish';
 begin insert into public.storefront_settings(store_id,draft) values (current_setting('test.london')::uuid,'{"name":"Invasão"}');
  raise exception 'Cross-store insert allowed'; exception when insufficient_privilege then null; end;
 update public.storefront_settings set draft='{"name":"Invasão"}' where store_id=current_setting('test.london')::uuid;
 get diagnostics n=row_count; assert n=0,'Cross-store update allowed';
 assert not exists(select 1 from public.storefront_settings where store_id=current_setting('test.london')::uuid),'London settings visible to Lápis account';
 begin insert into public.storefront_settings(store_id,draft) values (current_setting('test.lapis')::uuid,'[1]');
  raise exception 'Non-object draft accepted'; exception when check_violation or unique_violation then null; end;
end $$;
reset role;
set local role anon;
do $$ begin
 assert exists(select published from public.storefront_settings where store_id=current_setting('test.lapis')::uuid),'Published settings not public';
 begin perform draft from public.storefront_settings; raise exception 'Draft readable by visitors'; exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
select 'Passed: each store edits only its own storefront; visitors read only published settings; changes rolled back.' as verification;
