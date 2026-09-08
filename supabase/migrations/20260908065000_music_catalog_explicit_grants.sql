revoke all on public.music_catalog from anon,authenticated;
grant select on public.music_catalog to anon,authenticated;
grant insert,update on public.music_catalog to authenticated;
