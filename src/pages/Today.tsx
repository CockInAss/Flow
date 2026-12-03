import { useState } from 'react'
import { Link } from 'react-router-dom'
import TaskRow, { formatDay } from '../components/TaskRow'
import { Card, Empty, PageTitle } from '../components/ui'
import { WorkspaceFilter, useWorkspaces } from '../components/workspace'
import { addDays, dayKey } from '../data/db'
import { MAX_FOCUS, useStore } from '../data/store'

const DAYS = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag']
const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']

function greeting(hour: number): string {
  if (hour < 12) return 'Goedemorgen'
  if (hour < 18) return 'Goedemiddag'
  return 'Goedenavond'
}

function plural(n: number, one: string, many: string) {
  return `${n === 0 ? 'geen' : n} ${n === 1 ? one : many}`
}

export default function Today() {
  const { current } = useWorkspaces()
  const [notice, setNotice] = useState('')
  const [now] = useState(() => new Date())
  const { tasks, inbox, loading } = useStore()
  const all = loading ? undefined : tasks
  const today = dayKey(now)
  const weekAhead = addDays(today, 7)

  const mine = (all ?? []).filter((t) => current === 'all' || t.workspaceId === current)
  const open = mine.filter((t) => t.status !== 'done')
  const focus = mine.filter((t) => t.focusDate === today)
  const rest = open.filter((t) => t.focusDate !== today && !t.someday && (t.scheduledDate ?? t.dueDate ?? today) <= today)
  const deadlines = open.filter((t) => t.dueDate && t.dueDate <= weekAhead).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))
  const waiting = open.filter((t) => t.status === 'waiting')
  const emptySlots = Math.max(0, MAX_FOCUS - focus.length)

  const summary = `${plural(focus.length, 'focuspunt', 'focuspunten')}, ${plural(rest.length, 'andere taak', 'andere taken')} en ${plural(deadlines.length, 'deadline', 'deadlines')} deze week.`

  return (
    <>
      <PageTitle eyebrow={`${DAYS[now.getDay()]} ${now.getDate()} ${MONTHS[now.getMonth()]}`} aside={<WorkspaceFilter />}>
        {greeting(now.getHours())}, Ales
      </PageTitle>
      {all && <p className="-mt-3 mb-8 text-[17px] text-muted first-letter:uppercase">{summary}</p>}

      {notice && (
        <p role="status" className="m-0 mb-5 rounded-2xl bg-lime-soft px-4 py-3 text-sm">
          {notice}
        </p>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <Card title="Focus van vandaag" action={<span className="text-[13px] font-bold text-muted">{focus.length} van {MAX_FOCUS}</span>}>
            {focus.map((t) => (
              <TaskRow key={t.id} task={t} large />
            ))}
            {all &&
              Array.from({ length: emptySlots }, (_, i) => (
                <div key={i} className="my-2 flex min-h-14 items-center gap-4 rounded-2xl border border-dashed border-edge px-4 text-[15px] text-muted">
                  <span className="font-display text-lg font-bold text-edge">{focus.length + i + 1}</span>
                  {i === 0 ? 'Kies een focuspunt met "Maak focus" bij een taak' : 'Vrij'}
                </div>
              ))}
          </Card>

          <Card title="Ook voor vandaag" action={<Link to="/taken" className="text-[13px] font-bold text-ink">Alle taken</Link>}>
            {all && rest.length === 0 && <Empty>Niets anders ingepland. Voeg taken toe in Taken of via de Inbox.</Empty>}
            {rest.map((t) => (
              <TaskRow key={t.id} task={t} onFocusFull={() => setNotice('Je hebt al drie focuspunten voor vandaag. Haal er eerst één weg.')} />
            ))}
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Link
            to="/inbox"
            className={`flex items-center justify-between rounded-[28px] px-6 py-5 no-underline shadow-[var(--shadow-card)] ${inbox.length > 0 ? 'bg-lime text-ink' : 'bg-surface text-muted'}`}
          >
            <span className="flex flex-col gap-0.5">
              <span className="text-[13px] font-bold tracking-[0.02em] uppercase">Inbox</span>
              <span className="text-[15px] font-medium">{inbox.length > 0 ? 'Klaar om te sorteren' : 'Alles staat op zijn plek'}</span>
            </span>
            <span className="font-display text-[44px] leading-none font-extrabold tracking-tight">{inbox.length}</span>
          </Link>

          <Card title="Deadlines, komende week">
            {all && deadlines.length === 0 && <Empty>Geen deadlines in zicht.</Empty>}
            {deadlines.map((t) => (
              <div key={t.id} className="flex min-h-11 items-center justify-between gap-3 border-b border-line text-[15px] last:border-b-0">
                <span className="min-w-0 truncate font-medium">{t.title}</span>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${t.dueDate! <= today ? 'bg-[#FBDCD8] text-danger' : 'bg-sunken text-ink'}`}>
                  {formatDay(t.dueDate!)}
                </span>
              </div>
            ))}
          </Card>

          <Card title="Wacht op anderen">
            {all && waiting.length === 0 && <Empty>Je wacht op niemand.</Empty>}
            {waiting.map((t) => (
              <div key={t.id} className="flex min-h-11 items-center justify-between gap-3 border-b border-line text-[15px] last:border-b-0">
                <span className="min-w-0 truncate font-medium">{t.title}</span>
                <span className="shrink-0 text-[13px] text-muted">{t.waitingReason ?? 'wacht'}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  )
}
