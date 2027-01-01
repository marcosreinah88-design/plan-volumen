-- Amigos 4: bloquear, reportar y freno de solicitudes (auditoría pedida por Marcos el 31 dic 2026; Apple 1.2 y la política de
-- contenido de usuarios de Google Play piden poder bloquear y reportar). Se pega en Supabase → SQL Editor → New query → Run, DESPUÉS de
-- amigos.sql, amigos2.sql, juntos.sql y retos.sql, y luego se corre otra vez cuentas.sql (para que los bloqueos se muden al traer
-- Amigos a otro equipo). Se puede correr otra vez sin romper nada. No borra ni cambia lo que ya hay.
--
-- Qué guarda:
--   amg_bloqueo : a quién bloqueó cada persona. Solo lo ve quien bloqueó; a la otra persona no se le avisa.
--   amg_reporte : quién reportó, a quién, qué cosa (publicación, historia o perfil), el motivo y el texto de lo reportado. Sin la foto.
--                 Lo ve solo quien administra la base. Se borra a los 12 meses, o antes si se borra la persona reportada.
--   amg_envio   : a quién le mandó solicitud cada persona y cuándo, para frenar a quien insiste. Se borra a los 30 días.
-- Bloquear borra la amistad o la solicitud, cierra el entreno juntos y saca a quien bloquea de los retos que compartían.
-- Quién lee/escribe: nadie directo. RLS encendido sin reglas; la app solo llama las funciones con su sesión anónima.

create table if not exists public.amg_bloqueo (
  yo uuid not null references auth.users (id) on delete cascade,
  otro uuid not null references auth.users (id) on delete cascade,
  t timestamptz not null default now(),
  primary key (yo, otro),
  check (yo <> otro)
);
create index if not exists amg_bloqueo_o on public.amg_bloqueo (otro);
create table if not exists public.amg_reporte (
  id bigint generated always as identity primary key,
  de uuid references auth.users (id) on delete set null,
  contra uuid not null references auth.users (id) on delete cascade,
  alias text not null,                     -- el @usuario que tenía al reportarlo
  tipo text not null check (tipo in ('post', 'historia', 'perfil')),
  ref bigint not null default 0,           -- id de la publicación o historia; 0 = perfil
  motivo smallint not null check (motivo between 0 and 4),   -- 0 acoso · 1 desnudos · 2 violencia u odio · 3 se hace pasar por alguien · 4 otra cosa
  copia text not null default '' check (char_length(copia) <= 2000),
  atendido boolean not null default false,
  t timestamptz not null default now()
);
create unique index if not exists amg_reporte_u on public.amg_reporte (de, contra, tipo, ref);
create table if not exists public.amg_envio (
  de uuid not null references auth.users (id) on delete cascade,
  a uuid not null references auth.users (id) on delete cascade,
  t timestamptz not null default now()
);
create index if not exists amg_envio_d on public.amg_envio (de, t);
alter table public.amg_bloqueo enable row level security;
alter table public.amg_reporte enable row level security;
alter table public.amg_envio enable row level security;
revoke all on table public.amg_bloqueo, public.amg_reporte, public.amg_envio from anon, authenticated;

-- Freno al mandar solicitud. Es un disparador: aunque se vuelva a correr amigos.sql, el bloqueo sigue.
--   bloqueado de un lado o del otro: 'noexiste' (a quien está bloqueado no se le dice) o 'bloqueaste' (a quien bloqueó)
--   3 a la misma persona en 30 días, o 20 en un día: 'insiste'
create or replace function public.amg_freno() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o uuid := case when new.de = new.a then new.b else new.a end;
begin
  if exists (select 1 from public.amg_bloqueo where yo = new.de and otro = o) then raise exception 'bloqueaste'; end if;
  if exists (select 1 from public.amg_bloqueo where yo = o and otro = new.de) then raise exception 'noexiste'; end if;
  perform 1 from public.amg_perfil where usuario = new.de for update;   -- de una en una, para que el tope no se salte
  delete from public.amg_envio where t < now() - interval '30 days';
  if (select count(*) from public.amg_envio where de = new.de and a = o) >= 3
     or (select count(*) from public.amg_envio where de = new.de and t > now() - interval '1 day') >= 20 then raise exception 'insiste'; end if;
  insert into public.amg_envio (de, a) values (new.de, o);
  return new;
end $$;
drop trigger if exists amg_freno on public.amg_amigo;
create trigger amg_freno before insert on public.amg_amigo for each row execute function public.amg_freno();

-- Las personas que bloqueé.
create or replace function public.amg_b_lista() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('alias', p.alias, 'nombre', p.nombre, 'color', p.color) order by b.t desc), '[]'::jsonb)
    from public.amg_bloqueo b join public.amg_perfil p on p.usuario = b.otro where b.yo = auth.uid();
$$;

-- Bloquear (true) o desbloquear (false) por @usuario. Desbloquear no regresa la amistad.
create or replace function public.amg_b_poner(p_alias text, p_si boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); o uuid;
begin
  if u is null then raise exception 'sesion'; end if;
  if not exists (select 1 from public.amg_perfil where usuario = u) then raise exception 'perfil'; end if;
  select p.usuario into o from public.amg_perfil p where p.alias = lower(btrim(coalesce(p_alias, '')));
  if o is null or o = u then raise exception 'noexiste'; end if;
  if p_si is true then
    if (select count(*) from public.amg_bloqueo where yo = u) >= 500 then raise exception 'insiste'; end if;
    insert into public.amg_bloqueo (yo, otro) values (u, o) on conflict do nothing;
    perform public.amg_quitar(o);
    delete from public.amg_reto_p p where p.usuario = u and exists (select 1 from public.amg_reto_p q where q.reto = p.reto and q.usuario = o);
  else
    delete from public.amg_bloqueo where yo = u and otro = o;
  end if;
  return public.amg_b_lista();
end $$;

-- Reportar una publicación, una historia o un perfil. Lo que no puedo ver no lo puedo reportar. Máx. 10 al día; repetido no se duplica.
create or replace function public.amg_reportar(p_tipo text, p_ref bigint, p_alias text, p_motivo int) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); o uuid; al text; tx text := '';
begin
  if u is null then raise exception 'sesion'; end if;
  perform 1 from public.amg_perfil where usuario = u for update;
  if not found then raise exception 'perfil'; end if;
  if p_motivo is null or p_motivo not between 0 and 4 then raise exception 'post'; end if;
  if p_tipo = 'post' then
    select p.usuario, left(p.datos::text, 2000) into o, tx from public.amg_post p where p.id = p_ref;
  elsif p_tipo = 'historia' then
    select s.usuario, s.texto into o, tx from public.amg_story s where s.id = p_ref and s.t > now() - interval '24 hours';
  elsif p_tipo = 'perfil' then
    select p.usuario, p.nombre into o, tx from public.amg_perfil p where p.alias = lower(btrim(coalesce(p_alias, '')));
  end if;
  if o is null or o = u or (p_tipo <> 'perfil' and not public.amg_ve(u, o)) then raise exception 'post'; end if;
  delete from public.amg_reporte where t < now() - interval '12 months';
  if (select count(*) from public.amg_reporte where de = u and t > now() - interval '1 day') >= 10 then raise exception 'insiste'; end if;
  select p.alias into al from public.amg_perfil p where p.usuario = o;
  insert into public.amg_reporte (de, contra, alias, tipo, ref, motivo, copia)
    values (u, o, coalesce(al, ''), p_tipo, case when p_tipo = 'perfil' then 0 else p_ref end, p_motivo, coalesce(tx, '')) on conflict do nothing;
end $$;

revoke all on function public.amg_freno() from public, anon, authenticated;
revoke all on function public.amg_b_lista() from public, anon, authenticated;
revoke all on function public.amg_b_poner(text, boolean) from public, anon, authenticated;
revoke all on function public.amg_reportar(text, bigint, text, int) from public, anon, authenticated;
grant execute on function public.amg_b_lista() to authenticated;
grant execute on function public.amg_b_poner(text, boolean) to authenticated;
grant execute on function public.amg_reportar(text, bigint, text, int) to authenticated;
