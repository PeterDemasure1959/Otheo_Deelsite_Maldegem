-- Uitvoeren als projecteigenaar in de Supabase SQL Editor.
begin;
create schema if not exists otheo;
revoke all on schema otheo from public, anon, authenticated;
create table if not exists otheo.leden (
  uid uuid primary key references auth.users(id) on delete cascade
);
create table if not exists otheo.stand (
  id text primary key check (id ~ '^[a-z][a-z0-9_-]{0,63}$'),
  done boolean not null,
  finished date,
  owner varchar(80) not null,
  due date,
  notes varchar(2000) not null,
  rev integer not null
);
alter table otheo.leden enable row level security;
alter table otheo.stand enable row level security;
revoke all on otheo.leden, otheo.stand from public, anon, authenticated;

-- Zonder argumenten lezen. Een wijziging betreft precies één actiepunt.
create or replace function public.ot_checklist(p jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  afgerond boolean;
  vandaag date := (now() at time zone 'Europe/Brussels')::date;
begin
  if not exists (select 1 from otheo.leden where uid=auth.uid()) then
    raise insufficient_privilege using message='Geen toegang';
  end if;
  if p is not null then
    afgerond := (p->>'done')::boolean;
    if (p->>'rev')::integer = 0 then
      insert into otheo.stand values (
        p->>'id', afgerond, case when afgerond then vandaag end,
        p->>'owner', nullif(p->>'due','')::date, p->>'notes', 1
      ) on conflict do nothing;
    else
      update otheo.stand set
        finished=case when afgerond then coalesce(finished,vandaag) end,
        done=afgerond, owner=p->>'owner', due=nullif(p->>'due','')::date,
        notes=p->>'notes', rev=rev+1
      where id=p->>'id' and rev=(p->>'rev')::integer;
    end if;
    if not found then
      raise exception using errcode='PT409', message='Actiepunt intussen gewijzigd';
    end if;
  end if;
  return coalesce((select jsonb_agg(s) from otheo.stand s),'[]'::jsonb);
end;
$$;
revoke all on function public.ot_checklist(jsonb) from public, anon;
grant execute on function public.ot_checklist(jsonb) to authenticated;
commit;
