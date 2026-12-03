import type { Session } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { dayKey, nowIso, taskPatchToRow, toInbox, toTask, toWorkspace, type InboxItem, type Task, type Workspace } from './db'
import { ideaPatchToRow, toIdea, type Idea, type IdeaKind } from './ideas'
import { supabase } from './supabase'

export const MAX_FOCUS = 3

interface NewTask {
  title: string
  workspaceId: string
  scheduledDate?: string | null
  someday?: boolean
}

interface NewIdea {
  kind: IdeaKind
  workspaceId: string
  title: string
  url?: string | null
  category?: string | null
  stage?: string | null
}

interface Store {
  session: Session
  loading: boolean
  error: string
  workspaces: Workspace[]
  inbox: InboxItem[]
  tasks: Task[]
  ideas: Idea[]
  /** Gevuld als de tabel voor ideeën nog niet bestaat in de database. */
  ideasMissing: boolean
  createIdea: (input: NewIdea) => Promise<void>
  updateIdea: (id: string, patch: Partial<Idea>) => Promise<void>
  inboxToIdea: (inboxId: string, workspaceId: string, kind: IdeaKind) => Promise<void>
  captureToInbox: (text: string) => Promise<void>
  archiveInboxItem: (id: string) => Promise<void>
  inboxToTask: (inboxId: string, workspaceId: string) => Promise<void>
  createTask: (input: NewTask) => Promise<void>
  updateTask: (id: string, patch: Partial<Task>) => Promise<void>
  toggleDone: (task: Task) => Promise<void>
  /** Geeft false terug als er al drie focuspunten zijn voor vandaag. */
  toggleFocus: (task: Task) => Promise<boolean>
  signOut: () => Promise<void>
}

const StoreContext = createContext<Store | null>(null)

function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  const i = list.findIndex((x) => x.id === item.id)
  if (i === -1) return [...list, item]
  const next = list.slice()
  next[i] = item
  return next
}

const remove = <T extends { id: string }>(list: T[], id: string) => list.filter((x) => x.id !== id)

export function DataProvider({ session, children }: { session: Session; children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [inbox, setInbox] = useState<InboxItem[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [ideasMissing, setIdeasMissing] = useState(false)

  const fail = useCallback((message: string) => setError(`Er ging iets mis: ${message}`), [])

  const load = useCallback(async () => {
    const [ws, ib, tk] = await Promise.all([
      supabase.from('workspaces').select('*').order('sort'),
      supabase.from('inbox_items').select('*').is('processed_at', null).order('created_at', { ascending: false }),
      supabase.from('tasks').select('*').is('archived_at', null),
    ])
    const err = ws.error ?? ib.error ?? tk.error
    if (err) {
      fail(err.message)
      setLoading(false)
      return
    }
    let wsRows = ws.data ?? []
    if (wsRows.length === 0) {
      // De database maakt de standaardwerkruimtes aan, zodat twee toestellen tegelijk geen dubbels maken.
      const seeded = await supabase.rpc('ensure_default_workspaces')
      if (seeded.error) fail('de werkruimtes konden niet aangemaakt worden. Voer migratie 003 uit in Supabase.')
      const again = await supabase.from('workspaces').select('*').order('sort')
      wsRows = again.data ?? []
    }
    setWorkspaces(wsRows.map(toWorkspace).sort((a, b) => a.order - b.order))
    setInbox((ib.data ?? []).map(toInbox))
    setTasks((tk.data ?? []).map(toTask))
    const id = await supabase.from('ideas').select('*').is('archived_at', null)
    setIdeasMissing(!!id.error)
    setIdeas((id.data ?? []).map(toIdea))
    setError('')
    setLoading(false)
  }, [fail])

  useEffect(() => {
    void load()
    const channel = supabase
      .channel('flow-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, (p) => {
        if (p.eventType === 'DELETE') setTasks((l) => remove(l, (p.old as { id: string }).id))
        else {
          const t = toTask(p.new)
          setTasks((l) => (t.archivedAt ? remove(l, t.id) : upsert(l, t)))
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inbox_items' }, (p) => {
        if (p.eventType === 'DELETE') setInbox((l) => remove(l, (p.old as { id: string }).id))
        else {
          const i = toInbox(p.new)
          setInbox((l) => (i.processedAt ? remove(l, i.id) : upsert(l, i)))
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ideas' }, (p) => {
        if (p.eventType === 'DELETE') setIdeas((l) => remove(l, (p.old as { id: string }).id))
        else {
          const i = toIdea(p.new)
          setIdeas((l) => (i.archivedAt ? remove(l, i.id) : upsert(l, i)))
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workspaces' }, () => void load())
      .subscribe()
    const onVisible = () => document.visibilityState === 'visible' && void load()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      void supabase.removeChannel(channel)
    }
  }, [load])

  const value = useMemo<Store>(() => {
    const updateTask = async (id: string, patch: Partial<Task>) => {
      const res = await supabase
        .from('tasks')
        .update({ ...taskPatchToRow(patch), updated_at: nowIso() })
        .eq('id', id)
        .select('*')
        .single()
      if (res.error) return fail(res.error.message)
      const t = toTask(res.data)
      setTasks((l) => (t.archivedAt ? remove(l, t.id) : upsert(l, t)))
    }

    return {
      session,
      loading,
      error,
      workspaces: workspaces.filter((w) => !w.archivedAt),
      inbox,
      tasks,
      ideas,
      ideasMissing,
      async createIdea(input) {
        const res = await supabase
          .from('ideas')
          .insert({
            kind: input.kind,
            workspace_id: input.workspaceId,
            title: input.title.trim(),
            url: input.url ?? null,
            category: input.category ?? null,
            stage: input.stage ?? null,
          })
          .select('*')
          .single()
        if (res.error) return fail(res.error.message)
        setIdeas((l) => upsert(l, toIdea(res.data)))
      },
      async updateIdea(id, patch) {
        const res = await supabase
          .from('ideas')
          .update({ ...ideaPatchToRow(patch), updated_at: nowIso() })
          .eq('id', id)
          .select('*')
          .single()
        if (res.error) return fail(res.error.message)
        const i = toIdea(res.data)
        setIdeas((l) => (i.archivedAt ? remove(l, i.id) : upsert(l, i)))
      },
      async inboxToIdea(inboxId, workspaceId, kind) {
        const res = await supabase.rpc('inbox_to_idea', { p_item: inboxId, p_workspace: workspaceId, p_kind: kind })
        if (res.error) return fail(res.error.message)
        setInbox((l) => remove(l, inboxId))
        if (res.data) {
          const i = await supabase.from('ideas').select('*').eq('id', res.data).single()
          if (!i.error) setIdeas((l) => upsert(l, toIdea(i.data)))
        }
      },
      async captureToInbox(raw) {
        const text = raw.trim()
        if (!text) return
        const url = text.match(/https?:\/\/\S+/)?.[0] ?? null
        const res = await supabase.from('inbox_items').insert({ text, url }).select('*').single()
        if (res.error) return fail(res.error.message)
        setInbox((l) => upsert(l, toInbox(res.data)))
      },
      async archiveInboxItem(id) {
        const res = await supabase.from('inbox_items').update({ processed_at: nowIso() }).eq('id', id)
        if (res.error) return fail(res.error.message)
        setInbox((l) => remove(l, id))
      },
      async inboxToTask(inboxId, workspaceId) {
        const res = await supabase.rpc('inbox_to_task', { p_item: inboxId, p_workspace: workspaceId, p_day: dayKey() })
        if (res.error) return fail(res.error.message)
        setInbox((l) => remove(l, inboxId))
        if (res.data) {
          const t = await supabase.from('tasks').select('*').eq('id', res.data).single()
          if (!t.error) setTasks((l) => upsert(l, toTask(t.data)))
        }
      },
      async createTask(input) {
        const res = await supabase
          .from('tasks')
          .insert({
            title: input.title.trim(),
            workspace_id: input.workspaceId,
            scheduled_date: input.scheduledDate ?? null,
            someday: input.someday ?? false,
          })
          .select('*')
          .single()
        if (res.error) return fail(res.error.message)
        setTasks((l) => upsert(l, toTask(res.data)))
      },
      updateTask,
      async toggleDone(task) {
        const done = task.status === 'done'
        await updateTask(task.id, { status: done ? 'todo' : 'done', completedAt: done ? null : nowIso() })
      },
      async toggleFocus(task) {
        const today = dayKey()
        if (task.focusDate === today) {
          await updateTask(task.id, { focusDate: null })
          return true
        }
        if (tasks.filter((t) => t.focusDate === today).length >= MAX_FOCUS) return false
        await updateTask(task.id, { focusDate: today, scheduledDate: task.scheduledDate ?? today, someday: false })
        return true
      },
      async signOut() {
        await supabase.auth.signOut()
      },
    }
  }, [session, loading, error, workspaces, inbox, tasks, ideas, ideasMissing, fail])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('DataProvider ontbreekt')
  return ctx
}
