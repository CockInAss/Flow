-- Flow, stap 3: ideeën, kansen en leren in één tabel.
-- Uitvoeren in Supabase: SQL Editor > New query > plak dit bestand > Run.
-- kind bepaalt waar een idee verschijnt: Bibliotheek, Kansen of Leren.

create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  workspace_id uuid not null references public.workspaces (id) on delete restrict,
  kind text not null check (kind in ('reference', 'opportunity', 'learning')),
  title text not null,
  url text,
  note text not null default '',
  category text,
  stage text,
  source_inbox_id uuid references public.inbox_items (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create index ideas_user_idx on public.ideas (user_id);

alter table public.ideas enable row level security;

create policy "Eigen ideeën" on public.ideas
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.workspaces w where w.id = workspace_id and w.user_id = (select auth.uid()))
  );

grant select, insert, update, delete on public.ideas to authenticated;

-- Zet een inbox-item om in precies één idee, kans of leerpunt.
create function public.inbox_to_idea(p_item uuid, p_workspace uuid, p_kind text)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_item public.inbox_items;
  v_title text;
  v_idea uuid;
begin
  select * into v_item from public.inbox_items
  where id = p_item and converted_id is null
  for update;
  if not found then
    return null;
  end if;

  v_title := left(split_part(v_item.text, E'\n', 1), 140);

  insert into public.ideas (workspace_id, kind, title, url, note, stage, source_inbox_id)
  values (
    p_workspace,
    p_kind,
    v_title,
    v_item.url,
    case when v_item.text = v_title then '' else v_item.text end,
    case p_kind when 'opportunity' then 'interesting' when 'learning' then 'to_learn' else null end,
    v_item.id
  )
  returning id into v_idea;

  update public.inbox_items
  set processed_at = now(), converted_kind = p_kind, converted_id = v_idea
  where id = p_item;

  return v_idea;
end;
$$;

revoke execute on function public.inbox_to_idea(uuid, uuid, text) from public, anon;
grant execute on function public.inbox_to_idea(uuid, uuid, text) to authenticated;

alter publication supabase_realtime add table public.ideas;
