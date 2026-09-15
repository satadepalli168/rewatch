create table if not exists private.deleted_member_access(user_id uuid primary key references auth.users(id) on delete cascade,deleted_at timestamptz not null default now());
alter table private.deleted_member_access enable row level security;
revoke all on private.deleted_member_access from public,anon,authenticated;
create or replace function private.delete_access_request(target_user uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_admin(),false) then raise exception 'Admin access required';end if;
 perform 1 from auth.users where id=target_user for update;
 if not found then raise exception 'Account not found';end if;
 if exists(select 1 from auth.users u join private.app_settings s on lower(u.email)=s.admin_email where u.id=target_user) then raise exception 'The owner account cannot be deleted';end if;
 insert into private.access_denials(user_id,denied_by) values(target_user,auth.uid()) on conflict(user_id) do update set denied_at=now(),denied_by=excluded.denied_by;
 insert into private.deleted_member_access(user_id) values(target_user) on conflict(user_id) do update set deleted_at=now();
 delete from private.access_requests where user_id=target_user;
 delete from private.subscribers where user_id=target_user;
 delete from private.test_subscribers where email=(select lower(email) from auth.users where id=target_user);
end;$$;
do $$ declare definition text;begin
 select pg_get_functiondef('private.list_access_requests()'::regprocedure) into definition;
 definition:=replace(definition,'where a.user_id is not null or s.user_id is not null or d.user_id is not null','where (a.user_id is not null or s.user_id is not null or d.user_id is not null) and not exists(select 1 from private.deleted_member_access x where x.user_id=u.id)');
 execute definition;
 select pg_get_functiondef('private.google_subscriber_directory()'::regprocedure) into definition;
 definition:=replace(definition,'where exists(select 1 from auth.identities i where i.user_id=u.id', 'where not exists(select 1 from private.deleted_member_access x where x.user_id=u.id) and exists(select 1 from auth.identities i where i.user_id=u.id');
 definition:=replace(definition,$text$case when lower(u.email)=settings.admin_email or s.user_id is not null then 'Joined'$text$, $text$case when exists(select 1 from private.access_denials d where d.user_id=u.id) then 'Denied' when lower(u.email)=settings.admin_email or s.user_id is not null then 'Joined'$text$);
 execute definition;
 select pg_get_functiondef('private.review_access_request(uuid,boolean)'::regprocedure) into definition;
 definition:=replace(definition,'if approve then','if approve then delete from private.deleted_member_access where user_id=target_user;');
 execute definition;
end;$$;
