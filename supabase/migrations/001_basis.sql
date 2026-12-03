-- Flow, databasebasis: werkruimtes, inbox en taken.
-- Uitvoeren in Supabase: SQL Editor > New query > plak dit bestand > Run.
-- Elke rij hoort bij één gebruiker. Row Level Security zorgt dat niemand anders ze ziet.

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  color text not null,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create table public.inbox_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  text text not null,
  url text,
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  converted_kind text,
  converted_id uuid
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  workspace_id uuid not null references public.workspaces (id) on delete restrict,
  title text not null,
  notes text not null default '',
  status text not null default 'todo' check (status in ('todo', 'doing', 'waiting', 'done')),
  due_date date,
  scheduled_date date,
  someday boolean not null default false,
  focus_date date,
  estimate_min integer,
  waiting_reason text,
  source_inbox_id uuid references public.inbox_items (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  archived_at timestamptz
);

create index tasks_user_idx on public.tasks (user_id);
create index inbox_items_user_idx on public.inbox_items (user_id);
create index workspaces_user_idx on public.workspaces (user_id);

alter table public.workspaces enable row level security;
alter table public.inbox_items enable row level security;
alter table public.tasks enable row level security;

create policy "Eigen werkruimtes" on public.workspaces
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Eigen inbox" on public.inbox_items
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Eigen taken" on public.tasks
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.workspaces w where w.id = workspace_id and w.user_id = (select auth.uid()))
  );

grant select, insert, update, delete on public.workspaces, public.inbox_items, public.tasks to authenticated;

-- Zet een inbox-item om in precies één taak. Een tweede klik maakt geen dubbel.
create function public.inbox_to_task(p_item uuid, p_workspace uuid, p_day date)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_item public.inbox_items;
  v_title text;
  v_task uuid;
begin
  select * into v_item from public.inbox_items
  where id = p_item and converted_id is null
  for update;
  if not found then
    return null;
  end if;

  v_title := left(split_part(v_item.text, E'\n', 1), 140);

  insert into public.tasks (workspace_id, title, notes, scheduled_date, source_inbox_id)
  values (p_workspace, v_title, case when v_item.text = v_title then '' else v_item.text end, p_day, v_item.id)
  returning id into v_task;

  update public.inbox_items
  set processed_at = now(), converted_kind = 'task', converted_id = v_task
  where id = p_item;

  return v_task;
end;
$$;

revoke execute on function public.inbox_to_task(uuid, uuid, date) from public, anon;
grant execute on function public.inbox_to_task(uuid, uuid, date) to authenticated;

-- Live bijwerken tussen toestellen.
alter publication supabase_realtime add table public.workspaces, public.inbox_items, public.tasks;
