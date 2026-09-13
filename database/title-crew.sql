alter table public.titles
 add column if not exists music_directors text[] not null default '{}',
 add column if not exists producers text[] not null default '{}',
 add column if not exists studios text[] not null default '{}',
 add column if not exists editors text[] not null default '{}';
