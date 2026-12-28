-- Topes contra abuso (28 dic 2026, pedido por Marcos: que no nos pase lo de las apps hechas con IA). Se pega en Supabase →
-- SQL Editor → New query → Run, DESPUÉS de cuentas.sql y retos.sql. Se puede correr otra vez sin romper nada. No borra ni lee datos.
--
-- Por qué: las tablas están cerradas, pero una sola persona con la app podía subir respaldos o fotos sin parar hasta llenar los
-- 500 MB gratis. Supabase no cobra en el plan gratis, pero deja de contestar (error 402) y se cae para TODOS.
-- Qué hace:
--   1. Respaldo de la cuenta: una subida cada 5 segundos por cuenta, y 250 MB entre todas.
--   2. Fotos de Amigos: una publicación o historia cada 4 segundos por persona, 100 MB de fotos y 40 MB de historias entre todos.
--      Con las fotos llenas se puede publicar sin foto; las historias se liberan solas a las 24 horas; las publicaciones no caducan.
--   3. Al quitar a un amigo se cierra también el entreno que hacían juntos: antes seguía viendo tus series hasta 6 horas.
--   4. Le quita a la app el permiso directo sobre uso_ia (ya estaba cerrada con RLS; así queda cerrada dos veces, como las demás).
-- Son disparadores: no cambian las funciones cta_* ni amg_*. Errores que manda: 'muchos' (espera) y 'espacio' (lleno).
-- Para quitarlos: drop trigger lim_cuenta on public.cta_cuenta; drop trigger lim_post on public.amg_post;
--                 drop trigger lim_story on public.amg_story; drop trigger lim_quitado on public.amg_amigo;
-- Guarda solo la hora de la última subida (subio). Se borra con la cuenta o al salir de Amigos.

revoke all on table public.uso_ia from anon, authenticated;
alter table public.cta_cuenta add column if not exists subio timestamptz;
alter table public.amg_perfil add column if not exists subio timestamptz;

create or replace function public.lim_cuenta() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.subio > now() - interval '5 seconds' then raise exception 'muchos'; end if;
  -- octet_length no abre los respaldos: solo lee su tamaño. Quien no crece siempre puede subir, aunque esté lleno.
  if octet_length(new.datos) > coalesce(octet_length(old.datos), 0)
     and (select coalesce(sum(octet_length(x.datos)), 0) from public.cta_cuenta x where x.id <> new.id) + octet_length(new.datos) > 262144000
  then raise exception 'espacio'; end if;
  new.subio := now();
  return new;
end $$;
drop trigger if exists lim_cuenta on public.cta_cuenta;
create trigger lim_cuenta before update of datos on public.cta_cuenta for each row execute function public.lim_cuenta();

create or replace function public.lim_foto() returns trigger
language plpgsql security definer set search_path = '' as $$
declare s timestamptz;
begin
  -- "for update": si manda varias a la vez, pasan de una en una y el tope no se salta
  select p.subio into s from public.amg_perfil p where p.usuario = new.usuario for update;
  if s > now() - interval '4 seconds' then raise exception 'muchos'; end if;
  if new.foto is not null then
    if tg_table_name = 'amg_post' and (select coalesce(sum(octet_length(x.foto)), 0) from public.amg_post x) > 104857600 then raise exception 'espacio'; end if;
    if tg_table_name = 'amg_story' and (select coalesce(sum(octet_length(x.foto)), 0) from public.amg_story x) > 41943040 then raise exception 'espacio'; end if;
  end if;
  update public.amg_perfil set subio = now() where usuario = new.usuario;
  return new;
end $$;
drop trigger if exists lim_post on public.amg_post;
create trigger lim_post before insert on public.amg_post for each row execute function public.lim_foto();
drop trigger if exists lim_story on public.amg_story;
create trigger lim_story before insert on public.amg_story for each row execute function public.lim_foto();

create or replace function public.lim_quitado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.amg_junto j set estado = case when j.estado = 'inv' then 'no' else 'fin' end, ta = now()
   where j.estado in ('inv', 'on') and ((j.a = old.a and j.b = old.b) or (j.a = old.b and j.b = old.a));
  return null;
end $$;
drop trigger if exists lim_quitado on public.amg_amigo;
create trigger lim_quitado after delete on public.amg_amigo for each row execute function public.lim_quitado();

revoke all on function public.lim_cuenta() from public, anon, authenticated;
revoke all on function public.lim_foto() from public, anon, authenticated;
revoke all on function public.lim_quitado() from public, anon, authenticated;
