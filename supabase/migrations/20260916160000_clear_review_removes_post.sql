-- Clearing a journal review must remove the live feed post. Explicit
-- "Remove post" tombstones stay in place so they are not resurrected.
create or replace function private.sync_review_post() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if nullif(btrim(new.review),'') is not null and exists(select 1 from public.member_profiles where user_id=new.user_id) then
  insert into private.community_posts(user_id,title_id,kind,created_at,updated_at)
  values(new.user_id,new.title_id,'review',coalesce(new.review_updated_at,now()),coalesce(new.review_updated_at,now()))
  on conflict(user_id,title_id) where kind='review' do update set updated_at=excluded.updated_at;
 else
  delete from private.community_posts
  where user_id=new.user_id and title_id=new.title_id and kind='review' and deleted_at is null;
 end if;
 return new;
end;$$;
