import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import TaskRow, { formatDay } from '../components/TaskRow'
import { Card, Empty } from '../components/ui'
import { WorkspaceFilter, useWorkspaces } from '../components/workspace'
import { addDays, db, dayKey } from '../data/db'

const DAYS = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag']
const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']

function greeting(hour: number): string {
  if (hour < 12) return 'Goedemorgen'
  if (hour < 18) return 'Goedemiddag'
  return 'Goedenavond'
}

export default function Today() {
  const { current } = useWorkspaces()
  const [notice, setNotice] = useState('')
  const now = new Date()
  const today = dayKey(now)
  const weekAhead = addDays(today, 7)
  const all = useLiveQuery(() => db.tasks.filter((t) => !t.archivedAt).toArray(), [])
  const inboxCount = useLiveQuery(() => db.inbox.filter((i) => !i.processedAt).count(), []) ?? 0

  const mine = (all ?? []).filter((t) => current === 'all' || t.workspaceId === current)
  const open = mine.filter((t) => t.status !== 'done')
  const focus = mine.filter((t) => t.focusDate === today)
  const rest = open.filter((t) => t.focusDate !== today && !t.someday && (t.scheduledDate ?? t.dueDate ?? today) <= today)
  const deadlines = open.filter((t) => t.dueDate && t.dueDate <= weekAhead).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))
  const waiting = open.filter((t) => t.status === 'waiting')

  return (
    <div className="max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div className="flex-1 basis-64">
          <p className="m-0 mb-1.5 text-sm text-muted">
            {DAYS[now.getDay()]} {now.getDate()} {MONTHS[now.getMonth()]}
          </p>
          <h1 className="m-0 font-display text-4xl leading-none font-bold tracking-tight md:text-[40px]">{greeting(now.getHours())}, Ales</h1>
        </div>
        <WorkspaceFilter />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <Card title="Focus van vandaag">
            {all && focus.length === 0 && (
              <Empty>
                Nog geen focuspunten. Kies er hieronder of in <Link to="/taken" className="font-bold text-ink">Taken</Link> maximaal drie.
              </Empty>
            )}
            {focus.map((t) => (
              <TaskRow key={t.id} task={t} large />
            ))}
          </Card>
          {notice && (
            <p role="status" className="m-0 rounded-2xl bg-lime-soft px-4 py-3 text-sm">
              {notice}
            </p>
          )}
          <Card title="Ook voor vandaag">
            {all && rest.length === 0 && <Empty>Niets anders ingepland.</Empty>}
            {rest.map((t) => (
              <TaskRow key={t.id} task={t} onFocusFull={() => setNotice('Je hebt al drie focuspunten voor vandaag. Haal er eerst één weg.')} />
            ))}
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          {inboxCount > 0 && (
            <Link to="/inbox" className="flex items-center justify-between rounded-3xl bg-lime-soft px-5 py-4 text-[15px] font-bold text-ink no-underline">
              Inbox
              <span>{inboxCount} te sorteren</span>
            </Link>
          )}
          <Card title="Deadlines, komende zeven dagen">
            {all && deadlines.length === 0 && <Empty>Geen deadlines in zicht.</Empty>}
            {deadlines.map((t) => (
              <div key={t.id} className="flex min-h-9 items-center justify-between gap-3 text-[15px]">
                <span className="min-w-0 truncate">{t.title}</span>
                <span className={`shrink-0 text-[13px] ${t.dueDate! <= today ? 'font-bold text-danger' : 'text-muted'}`}>{formatDay(t.dueDate!)}</span>
              </div>
            ))}
          </Card>
          <Card title="Wacht op anderen">
            {all && waiting.length === 0 && <Empty>Je wacht op niemand.</Empty>}
            {waiting.map((t) => (
              <div key={t.id} className="flex min-h-9 items-center justify-between gap-3 text-[15px]">
                <span className="min-w-0 truncate">{t.title}</span>
                <span className="shrink-0 text-[13px] text-muted">{t.waitingReason ?? 'wacht'}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  )
}
