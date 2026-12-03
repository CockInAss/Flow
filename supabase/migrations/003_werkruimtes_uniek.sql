-- Flow, herstel: dubbele werkruimtes opruimen en voortaan voorkomen.
-- Uitvoeren in Supabase: SQL Editor > New query > plak dit bestand > Run.
-- Taken en ideeën die aan een dubbel hingen, verhuizen naar de oudste werkruimte met dezelfde naam.

create temporary table ws_dups on commit drop as
select id, keep
from (
  select
    id,
    first_value(id) over (partition by user_id, name order by created_at, id) as keep,
    row_number() over (partition by user_id, name order by created_at, id) as rn
  from public.workspaces
) r
where rn > 1;

update public.tasks t set workspace_id = d.keep from ws_dups d where t.workspace_id = d.id;

do $$
begin
  if to_regclass('public.ideas') is not null then
    update public.ideas i set workspace_id = d.keep from ws_dups d where i.workspace_id = d.id;
  end if;
end $$;

delete from public.workspaces w using ws_dups d where w.id = d.id;

create unique index workspaces_user_name_uniq on public.workspaces (user_id, name);

-- Maakt de drie standaardwerkruimtes aan als ze nog niet bestaan. Twee keer tegelijk oproepen maakt geen dubbels.
create function public.ensure_default_workspaces()
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.workspaces (name, color, sort)
  values ('LightsOn', '#8DB81E', 0), ('Kepler', '#1E9E6A', 1), ('Persoonlijk', '#3D6FE0', 2)
  on conflict (user_id, name) do nothing;
$$;

revoke execute on function public.ensure_default_workspaces() from public, anon;
grant execute on function public.ensure_default_workspaces() to authenticated;
