-- Celé to vlož do Supabase: SQL Editor > New query > Run. Dá se spustit i opakovaně.
create table if not exists public.zapisniky (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (octet_length(data::text) < 2000000),
  upraveno timestamptz not null default clock_timestamp()
);

-- Čas změny určuje vždy databáze, ne zařízení.
create or replace function public.zapisniky_cas() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.upraveno := clock_timestamp();
  return new;
end $$;
drop trigger if exists zapisniky_cas on public.zapisniky;
create trigger zapisniky_cas before insert or update on public.zapisniky
  for each row execute function public.zapisniky_cas();

-- Každý vidí a mění jen svůj zápisník, nepřihlášený nic.
alter table public.zapisniky enable row level security;
revoke all on public.zapisniky from anon, authenticated;
grant select, insert, update, delete on public.zapisniky to authenticated;

drop policy if exists "vlastni cteni" on public.zapisniky;
drop policy if exists "vlastni vlozeni" on public.zapisniky;
drop policy if exists "vlastni zmena" on public.zapisniky;
drop policy if exists "vlastni smazani" on public.zapisniky;
create policy "vlastni cteni" on public.zapisniky for select to authenticated using ((select auth.uid()) = user_id);
create policy "vlastni vlozeni" on public.zapisniky for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "vlastni zmena" on public.zapisniky for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "vlastni smazani" on public.zapisniky for delete to authenticated using ((select auth.uid()) = user_id);
