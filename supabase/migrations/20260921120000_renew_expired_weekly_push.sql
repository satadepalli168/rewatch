-- Saving an expired weekly pick starts a new 24-hour promotion.
-- Active promotions keep their original deadline during unrelated edits.
create or replace function private.stamp_title_feature() returns trigger
language plpgsql set search_path='' as $$
begin
 if new.weekly_featured is true then
  if tg_op='INSERT' then
   new.weekly_featured_until=now()+interval '1 day';
  elsif old.weekly_featured is distinct from true
    or old.weekly_featured_until is null or old.weekly_featured_until<=now() then
   new.weekly_featured_until=now()+interval '1 day';
  else new.weekly_featured_until=old.weekly_featured_until;
  end if;
 else new.weekly_featured_until=null;
 end if;
 return new;
end;$$;
revoke all on function private.stamp_title_feature() from public,anon,authenticated;
