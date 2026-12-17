-- Nutriólogo IA (fase 2, paso 8, 17 dic 2026): contador de revisiones por persona y por día.
-- Se pega una sola vez en Supabase → SQL Editor → New query → Run. Se puede correr otra vez sin romper nada.
-- Guarda solo: id anónimo de la sesión, fecha y cuántas veces usó la IA. Nada del plan ni de la persona.

create table if not exists public.uso_ia (
  usuario uuid not null,
  dia date not null,
  n int not null default 0,
  primary key (usuario, dia)
);
-- RLS encendido y sin reglas: nadie la lee ni la escribe desde la app; solo la función del servidor (secret key).
alter table public.uso_ia enable row level security;

-- Suma 1 si hay cupo. Regresa cuántas quedan hoy a esa persona (0 o más), -1 si ya no le quedan, -2 si se acabó el cupo del día.
create or replace function public.usar_ia(u uuid, lim_u int, lim_d int) returns int
language plpgsql security definer set search_path = '' as $$
declare
  d date := (now() at time zone 'America/Mexico_City')::date;
  nt int;
  nu int;
begin
  select coalesce(sum(x.n), 0) into nt from public.uso_ia x where x.dia = d;
  if nt >= lim_d then return -2; end if;
  insert into public.uso_ia as x (usuario, dia, n) values (u, d, 1)
    on conflict (usuario, dia) do update set n = x.n + 1 where x.n < lim_u
    returning x.n into nu;
  if nu is null then return -1; end if;
  return lim_u - nu;
end $$;

-- Si la IA falla, la vez no cuenta.
create or replace function public.devolver_ia(u uuid) returns void
language sql security definer set search_path = '' as $$
  update public.uso_ia set n = greatest(n - 1, 0)
  where usuario = u and dia = (now() at time zone 'America/Mexico_City')::date;
$$;

revoke all on function public.usar_ia(uuid, int, int) from public, anon, authenticated;
revoke all on function public.devolver_ia(uuid) from public, anon, authenticated;
grant execute on function public.usar_ia(uuid, int, int) to service_role;
grant execute on function public.devolver_ia(uuid) to service_role;
