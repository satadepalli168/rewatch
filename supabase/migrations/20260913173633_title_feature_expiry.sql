alter table public.titles add column if not exists weekly_featured_until timestamptz;
-- Existing selections have no recorded start date; retire their promotion now.
update public.titles set weekly_featured=null where weekly_featured is true and weekly_featured_until is null;
create or replace function private.stamp_title_feature() returns trigger language plpgsql set search_path='' as $$
begin
 if new.weekly_featured is true then
  if tg_op='INSERT' then new.weekly_featured_until=now()+interval '1 day';
  elsif old.weekly_featured is distinct from true then new.weekly_featured_until=now()+interval '1 day';
  else new.weekly_featured_until=old.weekly_featured_until; end if;
 else new.weekly_featured_until=null; end if;
 return new;
end;$$;
revoke all on function private.stamp_title_feature() from public,anon,authenticated;
create trigger stamp_title_feature before insert or update on public.titles for each row execute function private.stamp_title_feature();
