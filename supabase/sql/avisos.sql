-- Avisos al celular para todos (18 dic 2026). Se pega en Supabase → SQL Editor → New query → Run, DESPUÉS de
-- nutriologo.sql. Se puede correr otra vez sin romper nada.
--
-- Qué guarda (solo de quien toca "Activar avisos"):
--   avisos_sub : la suscripción push de su celular (dirección del servicio de Apple/Google y sus llaves públicas).
--   avisos_cola: la HORA de cada aviso de los próximos 7 días y un código al azar (k). El texto ("Comida · …") NO sube:
--                lo arma el celular al llegar el aviso (decidido por Marcos el 18 dic 2026). La nube no sabe qué es.
-- Cuánto dura: cada aviso se borra al mandarse (o a la hora si no se pudo); la suscripción, si la app no se abre en 30 días.
-- Se borra todo con "Apagar avisos" o con "Borrar mis datos" (borra el usuario anónimo y todo cae en cascada).
--
-- Quién lee/escribe: nadie directo. RLS encendido sin reglas; la app solo llama avisos_guardar / avisos_borrar con su
-- sesión anónima (cada quien lo suyo, por auth.uid()). La función "avisos" (servidor) usa las demás.

create table if not exists public.avisos_sub (
  usuario uuid primary key references auth.users (id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  actualizado timestamptz not null default now()
);
create table if not exists public.avisos_cola (
  usuario uuid not null references public.avisos_sub (usuario) on delete cascade,
  k text not null,
  at timestamptz not null,
  primary key (usuario, k)
);
create index if not exists avisos_cola_at on public.avisos_cola (at);
alter table public.avisos_sub enable row level security;
alter table public.avisos_cola enable row level security;
revoke all on table public.avisos_sub, public.avisos_cola from anon, authenticated;

-- La app guarda su suscripción y reemplaza TODOS sus avisos pendientes. items = [{"at": ms desde 1970, "k": "código"}].
-- Solo servicios de push reales (no se puede usar para mandar peticiones a otro lado), máx. 200 avisos, máx. 8 días.
create or replace function public.avisos_guardar(sub jsonb, items jsonb) returns int
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  ep text := sub->>'endpoint';
  pk text := sub->'keys'->>'p256dh';
  au text := sub->'keys'->>'auth';
  n int;
begin
  if u is null then raise exception 'sesion'; end if;
  if ep is null or length(ep) > 1000
     or ep !~ '^https://(([a-z0-9-]+\.)*push\.apple\.com|fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)/' then
    raise exception 'endpoint';
  end if;
  if pk is null or pk !~ '^[A-Za-z0-9_-]{86,88}$' or au is null or au !~ '^[A-Za-z0-9_-]{22,24}$' then raise exception 'llaves'; end if;
  if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) > 200 then raise exception 'items'; end if;
  insert into public.avisos_sub as s (usuario, endpoint, p256dh, auth, actualizado) values (u, ep, pk, au, now())
    on conflict (usuario) do update set endpoint = excluded.endpoint, p256dh = excluded.p256dh, auth = excluded.auth, actualizado = now();
  -- si el celular abrió otra sesión anónima (p. ej. se borró la anterior), la suscripción vieja se quita: sin avisos dobles
  delete from public.avisos_sub s where s.endpoint = ep and s.usuario <> u;
  delete from public.avisos_cola c where c.usuario = u;
  insert into public.avisos_cola (usuario, k, at)
    select u, x->>'k', to_timestamp((x->>'at')::bigint / 1000.0)
      from jsonb_array_elements(items) x
     where jsonb_typeof(x) = 'object' and (x->>'k') ~ '^[A-Za-z0-9_-]{8,24}$' and (x->>'at') ~ '^[0-9]{13}$'
       and to_timestamp((x->>'at')::bigint / 1000.0) between now() - interval '1 minute' and now() + interval '8 days'
    on conflict do nothing;
  get diagnostics n = row_count;
  return n;
end $$;

-- "Apagar avisos": borra su suscripción y sus avisos.
create or replace function public.avisos_borrar() returns void
language sql security definer set search_path = '' as $$
  delete from public.avisos_sub where usuario = auth.uid();
$$;

-- Para la función "avisos": saca (y borra) los avisos que tocan. Los de hace más de 15 min ya no sirven: se borran sin mandar.
create or replace function public.avisos_tomar(lim int) returns table (usuario uuid, k text, endpoint text, p256dh text, auth text)
language sql security definer set search_path = '' as $$
  with d as (
    delete from public.avisos_cola c
     where (c.usuario, c.k) in (select x.usuario, x.k from public.avisos_cola x where x.at <= now() + interval '5 seconds' order by x.at limit lim)
    returning c.usuario, c.k, c.at
  )
  select d.usuario, d.k, s.endpoint, s.p256dh, s.auth
    from d join public.avisos_sub s on s.usuario = d.usuario
   where d.at >= now() - interval '15 minutes';
$$;

-- Para la función "avisos": quita suscripciones que Apple/Google ya dieron por muertas (404/410).
create or replace function public.avisos_quitar(us uuid[]) returns void
language sql security definer set search_path = '' as $$
  delete from public.avisos_sub where usuario = any (us);
$$;

-- Limpieza diaria (la corre el reloj): suscripciones sin abrir la app en 30 días, avisos viejos y lo de nutriologo.sql.
create or replace function public.avisos_limpiar() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.avisos_sub where actualizado < now() - interval '30 days';
  delete from public.avisos_cola where at < now() - interval '1 hour';
  perform public.limpiar_viejos();
end $$;

-- Contraseña del reloj: la crea la base sola (nadie la ve ni la copia). El reloj la manda y la función la revisa aquí.
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'avisos_reloj') then
    perform vault.create_secret(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'avisos_reloj', 'Reloj de avisos → función avisos');
  end if;
end $$;
create or replace function public.avisos_reloj_ok(t text) returns boolean
language sql security definer set search_path = '' as $$
  select coalesce(length(t) >= 32 and exists (select 1 from vault.decrypted_secrets s where s.name = 'avisos_reloj' and s.decrypted_secret = t), false);
$$;

revoke all on function public.avisos_guardar(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.avisos_borrar() from public, anon, authenticated;
revoke all on function public.avisos_tomar(int) from public, anon, authenticated;
revoke all on function public.avisos_quitar(uuid[]) from public, anon, authenticated;
revoke all on function public.avisos_limpiar() from public, anon, authenticated;
revoke all on function public.avisos_reloj_ok(text) from public, anon, authenticated;
grant execute on function public.avisos_guardar(jsonb, jsonb) to authenticated;
grant execute on function public.avisos_borrar() to authenticated;
grant execute on function public.avisos_tomar(int) to service_role;
grant execute on function public.avisos_quitar(uuid[]) to service_role;
grant execute on function public.avisos_reloj_ok(text) to service_role;

-- Reloj (Supabase Cron). Cada 10 s revisa si toca algún aviso (el de fin de descanso necesita ir casi al segundo);
-- SOLO entonces llama a la función, así casi no gasta llamadas del plan gratis (500 000 al mes). Una vez al día limpia.
-- "10 seconds" necesita Postgres 15.1.1.61 o más nuevo (Supabase Cron); si el reloj marca error, usar '* * * * *'.
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;
select cron.schedule('avisos', '10 seconds', $job$
  select net.http_post(
    url := 'https://vdfcqfgnxuphcpaesizf.supabase.co/functions/v1/avisos',
    headers := jsonb_build_object('content-type', 'application/json',
      'x-avisos-reloj', (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'avisos_reloj')),
    body := '{"v":1}'::jsonb,
    timeout_milliseconds := 60000)
  where exists (select 1 from public.avisos_cola c where c.at <= now() + interval '5 seconds');
$job$);
select cron.schedule('avisos-limpieza', '17 10 * * *', $job$ select public.avisos_limpiar(); $job$);  -- 4:17 a. m. en México
