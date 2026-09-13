create table if not exists private.review_comments (
 id uuid primary key default gen_random_uuid(),
 review_owner uuid not null references public.member_profiles(user_id) on delete cascade,
 title_id text not null references public.titles(id) on delete cascade,
 author_id uuid not null references public.member_profiles(user_id) on delete cascade,
 body text not null check (char_length(btrim(body)) between 1 and 2000),
 created_at timestamptz not null default now()
);
create index if not exists review_comments_thread on private.review_comments(review_owner,title_id,created_at,id);
alter table private.review_comments enable row level security;
revoke all on private.review_comments from public,anon,authenticated;
create or replace function private.profile_review_comments(target_username text,target_title text,operation text default 'list',comment_body text default null,comment_id uuid default null,page_number integer default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.member_profiles;
begin
 select * into p from public.member_profiles where username=lower(target_username);
 if not found or not private.profile_visible(p) or not coalesce(p.user_id=auth.uid() or p.share_reviews,false)
 or not exists(select 1 from public.library l join public.titles t on t.id=l.title_id where l.user_id=p.user_id and l.title_id=target_title and nullif(btrim(l.review),'') is not null and not coalesce(l.journal_removed,false) and t.deleted_at is null)
 then raise exception 'Review unavailable';end if;
 if page_number is null or page_number<0 or page_number>10000 then raise exception 'Invalid page';end if;
 if operation in ('post','delete') then
  if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Sign in with subscriber access to comment';end if;
  if operation='post' then
   if comment_body is null or char_length(btrim(comment_body)) not between 1 and 2000 then raise exception 'Write a comment between 1 and 2000 characters';end if;
   if not exists(select 1 from public.member_profiles where user_id=auth.uid() and username is not null) then raise exception 'Create your profile before commenting';end if;
   perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
   if exists(select 1 from private.review_comments where author_id=auth.uid() and created_at>now()-interval '5 seconds') then raise exception 'Please wait a few seconds before commenting again';end if;
   insert into private.review_comments(review_owner,title_id,author_id,body) values(p.user_id,target_title,auth.uid(),btrim(comment_body));
  else
   delete from private.review_comments where id=comment_id and review_owner=p.user_id and title_id=target_title and (author_id=auth.uid() or review_owner=auth.uid() or coalesce(private.is_admin(),false));
   if not found then raise exception 'Comment unavailable or deletion not permitted';end if;
  end if;
 elsif operation<>'list' or operation is null then raise exception 'Invalid operation';end if;
 return jsonb_build_object('total',(select count(*) from private.review_comments where review_owner=p.user_id and title_id=target_title),'rows',coalesce((select jsonb_agg(to_jsonb(r)) from (
 select c.id,c.body,c.created_at,a.display_name,case when private.profile_visible(a) then a.username end username,
 coalesce(c.author_id=auth.uid() or c.review_owner=auth.uid() or private.is_admin(),false) can_delete
 from private.review_comments c join public.member_profiles a on a.user_id=c.author_id
 where c.review_owner=p.user_id and c.title_id=target_title order by c.created_at desc,c.id limit 25 offset page_number*25
 ) r),'[]'::jsonb));
end;$$;
revoke all on function private.profile_review_comments(text,text,text,text,uuid,integer) from public;
grant execute on function private.profile_review_comments(text,text,text,text,uuid,integer) to anon,authenticated;
create or replace function public.profile_review_comments(target_username text,target_title text,operation text default 'list',comment_body text default null,comment_id uuid default null,page_number integer default 0)
returns jsonb language sql security invoker set search_path='' as $$select private.profile_review_comments(target_username,target_title,operation,comment_body,comment_id,page_number);$$;
revoke all on function public.profile_review_comments(text,text,text,text,uuid,integer) from public;
grant execute on function public.profile_review_comments(text,text,text,text,uuid,integer) to anon,authenticated;
