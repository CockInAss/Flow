import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import TaskRow from '../components/TaskRow'
import { Card, Empty, PageTitle } from '../components/ui'
import { WorkspaceFilter, useWorkspaces } from '../components/workspace'
import { createTask } from '../data/actions'
import { db, dayKey, type Task } from '../data/db'

type Tab = 'today' | 'upcoming' | 'all' | 'someday' | 'done'

const TABS: { id: Tab; label: string }[] = [
  { id: 'today', label: 'Vandaag' },
  { id: 'upcoming', label: 'Binnenkort' },
  { id: 'all', label: 'Alles' },
  { id: 'someday', label: 'Ooit' },
  { id: 'done', label: 'Afgewerkt' },
]

function inTab(t: Task, tab: Tab, today: string): boolean {
  const done = t.status === 'done'
  if (tab === 'done') return done
  if (done) return false
  if (tab === 'all') return true
  if (tab === 'someday') return t.someday
  const day = t.scheduledDate ?? t.dueDate
  if (tab === 'today') return !t.someday && (!day || day <= today)
  return !t.someday && !!day && day > today
}

export default function Tasks() {
  const [tab, setTab] = useState<Tab>('today')
  const [title, setTitle] = useState('')
  const [notice, setNotice] = useState('')
  const { current, workspaces } = useWorkspaces()
  const [targetWs, setTargetWs] = useState('')
  const today = dayKey()
  const all = useLiveQuery(() => db.tasks.filter((t) => !t.archivedAt).toArray(), [])

  const wsForNew = current !== 'all' ? current : targetWs || workspaces[0]?.id || ''
  const tasks = (all ?? [])
    .filter((t) => (current === 'all' || t.workspaceId === current) && inTab(t, tab, today))
    .sort((a, b) => (a.scheduledDate ?? a.dueDate ?? '9999').localeCompare(b.scheduledDate ?? b.dueDate ?? '9999') || a.createdAt.localeCompare(b.createdAt))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !wsForNew) return
    await createTask({
      title,
      workspaceId: wsForNew,
      scheduledDate: tab === 'someday' ? null : today,
      someday: tab === 'someday',
    })
    setTitle('')
  }

  return (
    <div className="max-w-4xl">
      <PageTitle aside={<WorkspaceFilter />}>Taken</PageTitle>

      <div className="mb-4 flex flex-wrap gap-1 rounded-3xl bg-surface p-1 shadow-sm" role="tablist" aria-label="Lijst">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`h-10 flex-1 rounded-full border-0 px-3.5 text-[13px] font-bold ${tab === t.id ? 'bg-sunken' : 'bg-transparent'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab !== 'done' && (
        <form onSubmit={submit} className="mb-4 flex flex-wrap items-center gap-3 rounded-3xl bg-surface px-5 py-3 shadow-sm">
          <label htmlFor="new-task" className="sr-only">
            Nieuwe taak
          </label>
          <input
            id="new-task"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nieuwe taak"
            className="h-11 min-w-0 flex-1 basis-52 border-0 bg-transparent text-base text-ink outline-none placeholder:text-muted"
          />
          {current === 'all' && (
            <>
              <label htmlFor="new-task-ws" className="sr-only">
                Werkruimte
              </label>
              <select id="new-task-ws" value={wsForNew} onChange={(e) => setTargetWs(e.target.value)} className="h-11 rounded-full border border-edge bg-surface px-3 text-sm">
                {workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </>
          )}
          <button type="submit" disabled={!title.trim()} className="h-11 rounded-full border-0 bg-ink px-5 text-sm font-bold text-surface disabled:opacity-40">
            Voeg toe
          </button>
        </form>
      )}

      {notice && (
        <p role="status" className="mb-3 rounded-2xl bg-lime-soft px-4 py-3 text-sm">
          {notice}
        </p>
      )}

      <Card>
        {all && tasks.length === 0 && <Empty>Niets in deze lijst.</Empty>}
        {tasks.map((t) => (
          <TaskRow key={t.id} task={t} showFocus={tab !== 'done'} onFocusFull={() => setNotice('Je hebt al drie focuspunten voor vandaag. Haal er eerst één weg.')} />
        ))}
      </Card>
    </div>
  )
}
