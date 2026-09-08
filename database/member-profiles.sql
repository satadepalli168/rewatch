begin;
create table public.member_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check(char_length(btrim(display_name)) between 1 and 60),
 bio text not null default '' check(char_length(bio)<=300),
 discoverable boolean not null default false,
 share_ratings boolean not null default false,
 share_reviews boolean not null default false,
 share_collection boolean not null default false
);
alter table public.member_profiles enable row level security;
revoke all on public.member_profiles from public,anon;
grant select,insert,update on public.member_profiles to authenticated;
create policy "Subscribers find opted in profiles" on public.member_profiles for select to authenticated using((select private.is_member()) and (discoverable or user_id=(select auth.uid())));
create policy "Create own member profile" on public.member_profiles for insert to authenticated with check((select private.is_member()) and user_id=(select auth.uid()));
create policy "Update own member profile" on public.member_profiles for update to authenticated using((select private.is_member()) and user_id=(select auth.uid())) with check((select private.is_member()) and user_id=(select auth.uid()));
create function private.read_member_profile(target_user uuid,page_number integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.member_profiles; own_profile boolean; can_rate boolean; can_review boolean; can_collect boolean; total bigint; rows jsonb;
begin
 if auth.uid() is null or not private.is_member() then raise exception 'Subscriber access required';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 select * into p from public.member_profiles where user_id=target_user;
 own_profile:=target_user=auth.uid();
 if not found or (not own_profile and not p.discoverable) then return null;end if;
 can_rate:=own_profile or p.share_ratings;can_review:=own_profile or p.share_reviews;can_collect:=own_profile or p.share_collection;
 select count(*) into total from public.library l join public.titles t on t.id=l.title_id and t.deleted_at is null
 where l.user_id=target_user and not coalesce(l.journal_removed,false)
 and ((can_rate and l.rating is not null) or (can_review and nullif(btrim(l.review),'') is not null) or (can_collect and (l.saved or l.status is not null or l.rating is not null or nullif(btrim(l.review),'') is not null or l.rewatch or l.rewatch_meter is not null or l.storyboard is not null or jsonb_array_length(coalesce(l.director_cuts,'[]'::jsonb))>0)));
 select coalesce(jsonb_agg(to_jsonb(v)),'[]'::jsonb) into rows from (
 select l.title_id,case when can_rate then l.rating else null end as rating,case when can_review then l.review else null end as review,
 can_collect and (coalesce(l.saved,false) or l.status is not null or l.rating is not null or nullif(btrim(l.review),'') is not null or coalesce(l.rewatch,false) or l.rewatch_meter is not null or l.storyboard is not null or jsonb_array_length(coalesce(l.director_cuts,'[]'::jsonb))>0) as in_collection
 from public.library l join public.titles t on t.id=l.title_id and t.deleted_at is null
 where l.user_id=target_user and not coalesce(l.journal_removed,false)
 and ((can_rate and l.rating is not null) or (can_review and nullif(btrim(l.review),'') is not null) or (can_collect and (l.saved or l.status is not null or l.rating is not null or nullif(btrim(l.review),'') is not null or l.rewatch or l.rewatch_meter is not null or l.storyboard is not null or jsonb_array_length(coalesce(l.director_cuts,'[]'::jsonb))>0)))
 order by t.title,l.title_id limit 30 offset page_number*30
 ) v;
 return jsonb_build_object('profile',to_jsonb(p),'own_profile',own_profile,'entries',rows,'total',total);
end;$$;
revoke all on function private.read_member_profile(uuid,integer) from public,anon;
grant execute on function private.read_member_profile(uuid,integer) to authenticated;
create function public.read_member_profile(target_user uuid,page_number integer default 0) returns jsonb language sql stable security invoker set search_path='' as $$select private.read_member_profile(target_user,page_number);$$;
revoke all on function public.read_member_profile(uuid,integer) from public,anon;
grant execute on function public.read_member_profile(uuid,integer) to authenticated;
commit;
