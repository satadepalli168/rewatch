-- Mirror of database/swipe-queue.sql for Supabase migration history.
begin;
create table if not exists public.swipe_queue (
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 title_id text not null references public.titles(id) on delete cascade,
 action text not null check (action in ('interested','not_interested')),
 created_at timestamptz not null default now(),
 consumed_at timestamptz
);
create index if not exists swipe_queue_user_open_idx on public.swipe_queue (user_id, created_at) where consumed_at is null;
create index if not exists swipe_queue_user_title_idx on public.swipe_queue (user_id, title_id, created_at desc);
alter table public.swipe_queue enable row level security;
revoke all on public.swipe_queue from public,anon;
grant select, insert on public.swipe_queue to authenticated;
drop policy if exists "Members read own swipe queue" on public.swipe_queue;
drop policy if exists "Members enqueue own swipe choices" on public.swipe_queue;
create policy "Members read own swipe queue" on public.swipe_queue for select to authenticated using (user_id = auth.uid() and private.is_member());
create policy "Members enqueue own swipe choices" on public.swipe_queue for insert to authenticated with check (user_id = auth.uid() and private.is_member());

create or replace function private.enqueue_swipe_choice(target_title text, swipe_action text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Member access required';end if;
 if swipe_action not in ('interested','not_interested') then raise exception 'Unknown swipe action';end if;
 if target_title is null or length(target_title)=0 then raise exception 'Title required';end if;
 insert into public.swipe_queue(user_id,title_id,action) values (auth.uid(), target_title, swipe_action);
end;$$;
revoke all on function private.enqueue_swipe_choice(text,text) from public,anon;
grant execute on function private.enqueue_swipe_choice(text,text) to authenticated;
create or replace function public.enqueue_swipe_choice(target_title text, swipe_action text) returns void
language sql security invoker set search_path='' as $$
 select private.enqueue_swipe_choice(target_title, swipe_action);
$$;
revoke all on function public.enqueue_swipe_choice(text,text) from public,anon;
grant execute on function public.enqueue_swipe_choice(text,text) to authenticated;

create or replace function private.next_swipe_queue(limit_count integer default 50) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_member(),false) then raise exception 'Member access required';end if;
 return coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at) from (
  select id, title_id, action, created_at from public.swipe_queue
  where user_id=auth.uid() and consumed_at is null
  order by created_at asc
  limit greatest(1, least(coalesce(limit_count,50), 200))
 ) r),'[]'::jsonb);
end;$$;
revoke all on function private.next_swipe_queue(integer) from public,anon;
grant execute on function private.next_swipe_queue(integer) to authenticated;
create or replace function public.next_swipe_queue(limit_count integer default 50) returns jsonb
language sql stable security invoker set search_path='' as $$
 select private.next_swipe_queue(limit_count);
$$;
revoke all on function public.next_swipe_queue(integer) from public,anon;
grant execute on function public.next_swipe_queue(integer) to authenticated;
commit;
