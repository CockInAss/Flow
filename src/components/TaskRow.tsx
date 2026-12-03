import { dayKey, type Task } from '../data/db'
import { useStore } from '../data/store'
import { Dot, useWorkspaces } from './workspace'

const WEEKDAYS = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za']
const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']

export function formatDay(key: string): string {
  const today = dayKey()
  if (key === today) return 'vandaag'
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const diff = Math.round((date.getTime() - new Date(today.replace(/-/g, '/')).getTime()) / 86400000)
  if (diff === 1) return 'morgen'
  if (diff === -1) return 'gisteren'
  return `${WEEKDAYS[date.getDay()]} ${d} ${MONTHS[m - 1]}`
}

export function formatEstimate(min: number | null): string {
  if (!min) return ''
  if (min < 60) return `${min} min`
  const h = min / 60
  return `${Number.isInteger(h) ? h : h.toFixed(1).replace('.', ',')} uur`
}

interface Props {
  task: Task
  large?: boolean
  showFocus?: boolean
  onFocusFull?: () => void
}

export default function TaskRow({ task, large = false, showFocus = true, onFocusFull }: Props) {
  const { byId } = useWorkspaces()
  const { toggleDone, toggleFocus } = useStore()
  const ws = byId.get(task.workspaceId)
  const done = task.status === 'done'
  const today = dayKey()
  const isFocus = task.focusDate === today
  const overdue = !done && !!task.dueDate && task.dueDate < today
  const meta = [ws?.name, formatEstimate(task.estimateMin)].filter(Boolean).join(', ')

  return (
    <div className="flex min-h-[60px] items-center gap-3 border-b border-line last:border-b-0">
      <button
        type="button"
        aria-label={done ? `Markeer "${task.title}" als niet klaar` : `Markeer "${task.title}" als klaar`}
        aria-pressed={done}
        onClick={() => toggleDone(task)}
        className="flex h-11 w-9 shrink-0 items-center justify-center border-0 bg-transparent p-0 md:w-11"
      >
        <span className={`box-border flex h-[24px] w-[24px] items-center justify-center rounded-full border-2 text-[13px] text-lime ${done ? 'border-ink bg-ink' : 'border-edge bg-transparent hover:border-ink'}`}>{done ? '✓' : ''}</span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-2">
        <span className={`${large ? 'text-base md:text-lg' : 'text-[15px]'} font-bold [overflow-wrap:anywhere] ${done ? 'line-through opacity-45' : ''}`}>{task.title}</span>
        <span className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
          {ws && <Dot color={ws.color} />}
          {meta}
          {task.dueDate && <span className={overdue ? 'font-bold text-danger' : ''}>deadline {formatDay(task.dueDate)}</span>}
        </span>
      </div>
      {task.status === 'waiting' && <span className="shrink-0 rounded-lg bg-lime-soft px-2 py-1 text-[11px] font-bold md:px-2.5 md:text-xs">Wacht</span>}
      {showFocus && !done && (
        <button
          type="button"
          aria-pressed={isFocus}
          onClick={async () => {
            const ok = await toggleFocus(task)
            if (!ok) onFocusFull?.()
          }}
          className={`h-9 shrink-0 rounded-full border px-3 text-xs font-bold md:px-3.5 ${isFocus ? 'border-lime bg-lime text-ink' : 'border-edge bg-transparent text-ink/70 hover:border-ink hover:text-ink'}`}
        >
          {isFocus ? 'Focus' : (<><span className="md:hidden">+ Focus</span><span className="hidden md:inline">Maak focus</span></>)}
        </button>
      )}
    </div>
  )
}
