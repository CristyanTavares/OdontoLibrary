-- Executar apenas no projeto da OdontoLibrary. Não altera tabelas existentes.
begin;

create table public.odonto_suggestions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  created_at timestamptz not null default now(),
  topic text not null check (char_length(btrim(topic)) between 1 and 160),
  interest_code text check (interest_code ~ '^[a-z0-9-]{1,64}$'),
  email text check (char_length(email) between 5 and 254 and email = lower(btrim(email))),
  language text not null check (language in ('pt','es','en')),
  country text check (country ~ '^[A-Z]{2}$'),
  attribution jsonb not null default '{}' check (jsonb_typeof(attribution) = 'object'),
  consent_at timestamptz,
  consent_version text,
  receipt_status text not null check (receipt_status in ('none','pending','sent','failed')),
  throttle_hash text not null check (throttle_hash ~ '^[0-9a-f]{64}$'),
  constraint contact_requires_opt_in check (
    (email is null and consent_at is null and consent_version is null and receipt_status = 'none')
    or (email is not null and consent_at is not null and consent_version is not null)
  )
);

-- Uma inscrição por e-mail e assunto, mesmo com tentativas simultâneas.
create unique index odonto_one_alert_per_topic on public.odonto_suggestions
  (email, (coalesce('id:' || interest_code, 'text:' || lower(btrim(topic)))))
  where email is not null;
create index odonto_suggestions_rate on public.odonto_suggestions (throttle_hash, created_at);
create index odonto_suggestions_recent on public.odonto_suggestions (created_at desc);

alter table public.odonto_suggestions enable row level security;
revoke all on public.odonto_suggestions from public, anon, authenticated, service_role;
grant select, insert, update (receipt_status) on public.odonto_suggestions to service_role;

-- A função roda com as permissões do chamador. A API pública não recebe permissão.
create function public.odonto_register_suggestion(entry jsonb)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  contact text := nullif(lower(btrim(entry->>'email')), '');
  fingerprint text := entry->>'throttle_hash';
  new_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(fingerprint, 0));
  if (select count(*) from public.odonto_suggestions
      where throttle_hash = fingerprint and created_at > now() - interval '10 minutes') >= 10 then
    return 'limited';
  end if;
  if contact is not null and (entry->'consent') is distinct from 'true'::jsonb then
    raise exception 'consent_required';
  end if;

  insert into public.odonto_suggestions
    (request_id, topic, interest_code, email, language, country, attribution,
     consent_at, consent_version, receipt_status, throttle_hash)
  values (
    (entry->>'request_id')::uuid, entry->>'topic', entry->>'interest_code',
    contact, entry->>'language', entry->>'country', coalesce(entry->'attribution','{}'::jsonb),
    case when contact is not null then now() end,
    case when contact is not null then 'topic-alert-v1' end,
    case when contact is not null and entry->'send_receipt' = 'true'::jsonb then 'pending' else 'none' end,
    fingerprint
  ) on conflict do nothing returning id into new_id;
  return coalesce(new_id::text, 'duplicate');
end;
$$;
revoke all on function public.odonto_register_suggestion(jsonb) from public, anon, authenticated;
grant execute on function public.odonto_register_suggestion(jsonb) to service_role;
commit;
