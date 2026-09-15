-- The existing is_admin helper is authenticated-only. This narrow wrapper is
-- safe for anonymous SELECT policies and never trusts client role metadata.
create function private.language_catalog_admin() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and coalesce(private.is_admin(),false);
$$;
revoke all on function private.language_catalog_admin() from public;
grant execute on function private.language_catalog_admin() to anon,authenticated;
alter policy "Global language access" on public.titles using ((select private.language_catalog_admin()) or private.language_allowed(audio_languages,original_language,language,edition_type));
alter policy "Global review language access" on public.public_reviews using ((select private.language_catalog_admin()) or private.title_language_allowed(title_id));
