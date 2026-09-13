-- Read/match normalization only: no catalog, saved record or policy rewrite.
create or replace function private.language_key(value text)
returns text language sql immutable set search_path='' as $$
 select case lower(btrim(value))
 when 'te' then 'telugu'
 when 'tel' then 'telugu'
 when 'hi' then 'hindi'
 when 'hin' then 'hindi'
 when 'ta' then 'tamil'
 when 'tam' then 'tamil'
 when 'ml' then 'malayalam'
 when 'mal' then 'malayalam'
 when 'en' then 'english'
 when 'eng' then 'english'
 when 'zh' then 'chinese'
 when 'zho' then 'chinese'
 when 'chi' then 'chinese'
 when 'cn' then 'chinese'
 when 'bn' then 'bangla'
 when 'ben' then 'bangla'
 when 'bengali' then 'bangla'
 when 'da' then 'danish'
 when 'dan' then 'danish'
 when 'nl' then 'dutch'
 when 'nld' then 'dutch'
 when 'dut' then 'dutch'
 when 'fr' then 'french'
 when 'fra' then 'french'
 when 'fre' then 'french'
 when 'de' then 'german'
 when 'deu' then 'german'
 when 'ger' then 'german'
 when 'it' then 'italian'
 when 'ita' then 'italian'
 when 'ja' then 'japanese'
 when 'jpn' then 'japanese'
 when 'kn' then 'kannada'
 when 'kan' then 'kannada'
 when 'ko' then 'korean'
 when 'kor' then 'korean'
 when 'no' then 'norwegian'
 when 'nor' then 'norwegian'
 when 'pl' then 'polish'
 when 'pol' then 'polish'
 when 'pt' then 'portuguese'
 when 'por' then 'portuguese'
 when 'ru' then 'russian'
 when 'rus' then 'russian'
 when 'es' then 'spanish'
 when 'spa' then 'spanish'
 when 'mr' then 'marathi'
 when 'mar' then 'marathi'
 when 'gu' then 'gujarati'
 when 'guj' then 'gujarati'
 when 'pa' then 'punjabi'
 when 'pan' then 'punjabi'
 when 'ur' then 'urdu'
 when 'urd' then 'urdu'
 when 'ar' then 'arabic'
 when 'ara' then 'arabic'
 when 'tr' then 'turkish'
 when 'tur' then 'turkish'
 when 'th' then 'thai'
 when 'tha' then 'thai'
 when 'id' then 'indonesian'
 when 'ind' then 'indonesian'
 when 'vi' then 'vietnamese'
 when 'vie' then 'vietnamese'
 when 'sv' then 'swedish'
 when 'swe' then 'swedish'
 when 'fi' then 'finnish'
 when 'fin' then 'finnish'
 when 'el' then 'greek'
 when 'ell' then 'greek'
 when 'gre' then 'greek'
 when 'he' then 'hebrew'
 when 'heb' then 'hebrew'
 when 'fa' then 'persian'
 when 'fas' then 'persian'
 when 'per' then 'persian'
 else lower(btrim(value)) end;
$$;
revoke all on function private.language_key(text) from public;
grant execute on function private.language_key(text) to anon,authenticated,service_role;

create or replace function private.available_audio(audio text[], original text, edition_language text, edition text)
returns text[] language sql immutable set search_path='' as $$
 select coalesce(array_agg(v order by position),'{}'::text[]) from (
 select private.language_key(value) v,min(ordinality) position
 from unnest(case when cardinality(audio)>0 then audio else array[coalesce(nullif(original,''),case when edition is distinct from 'dubbed' then edition_language end)] end) with ordinality as a(value,ordinality)
 where nullif(btrim(value),'') is not null and private.language_key(value) not in ('unknown','xx','und','zxx') group by private.language_key(value)
 ) x;
$$;

create or replace function public.set_language_access(allow_all boolean,allowed_languages text[]) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(private.is_admin(),false) then raise exception 'Admin access required' using errcode='42501';end if;
 if allow_all is null or allowed_languages is null or cardinality(allowed_languages)>200 or exists(select 1 from unnest(allowed_languages) l where l is null or length(btrim(l)) not between 1 and 100 or private.language_key(l) in ('unknown','xx','und','zxx')) then raise exception 'Choose valid audio languages';end if;
 update private.language_access set allow_all=set_language_access.allow_all,languages=(select coalesce(array_agg(l order by l),'{}') from (select distinct private.language_key(v) l from unnest(allowed_languages) v) x),revision=revision+1,updated_at=now() where id;
end;$$;

create or replace function private.language_allowed(audio text[],original text,edition_language text,edition text,personal text[] default '{}') returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select (p.allow_all and coalesce(cardinality(personal),0)=0) or exists(
 select 1 from unnest(private.available_audio(audio,original,edition_language,edition)) l
 where (p.allow_all or l in(select private.language_key(v) from unnest(p.languages) v)) and (coalesce(cardinality(personal),0)=0 or l in(select private.language_key(v) from unnest(personal) v))
 ) from private.language_access p where id),false);
$$;

create or replace function private.guard_audio_metadata() returns trigger language plpgsql set search_path='' as $$
begin
 -- Original-only import refreshes must not erase verified/manual additional audio.
 if tg_op='UPDATE' and cardinality(old.audio_languages)>1 and cardinality(new.audio_languages)=1 and private.language_key(new.audio_languages[1])=private.language_key(coalesce(new.original_language,new.language)) and not coalesce(private.is_admin(),false) then
 new.audio_languages:=old.audio_languages;new.audio_language_source:=old.audio_language_source;
 end if;
 if tg_op='UPDATE' and new.audio_languages is not distinct from old.audio_languages and new.audio_language_source is not distinct from old.audio_language_source then return new;end if;
 if exists(select 1 from unnest(new.audio_languages) l where nullif(btrim(l),'') is null) then raise exception 'Audio languages cannot contain empty values';end if;
 if exists(select 1 from unnest(new.audio_languages) l where private.language_key(l)<>private.language_key(coalesce(new.original_language,case when new.edition_type='original' then new.language end,''))) and coalesce(new.audio_language_source,new.edition_source,'') !~ '^https://[^ /]+/' then
 raise exception 'Additional audio languages require an HTTPS verification source';end if;
 return new;
end;$$;
