// Gegevensmodel van Flow. De database is Supabase (Postgres). Velden heten daar
// snake_case, in de app camelCase. De omzetting gebeurt hier, op één plek.

export type TaskStatus = 'todo' | 'doing' | 'waiting' | 'done'

export interface Workspace {
  id: string
  name: string
  color: string
  order: number
  archivedAt: string | null
}

export interface InboxItem {
  id: string
  text: string
  url: string | null
  createdAt: string
  processedAt: string | null
  convertedTo: { kind: 'task'; id: string } | null
}

export interface Task {
  id: string
  workspaceId: string
  title: string
  notes: string
  status: TaskStatus
  /** Deadline, los van wanneer je eraan werkt. JJJJ-MM-DD. */
  dueDate: string | null
  /** Dag waarop je de taak wil doen. JJJJ-MM-DD. */
  scheduledDate: string | null
  someday: boolean
  /** Dag waarvoor dit een focuspunt is. JJJJ-MM-DD. */
  focusDate: string | null
  estimateMin: number | null
  waitingReason: string | null
  sourceInboxId: string | null
  createdAt: string
  updatedAt: string
  completedAt: string | null
  archivedAt: string | null
}

type Row = Record<string, unknown>

export const toWorkspace = (r: Row): Workspace => ({
  id: r.id as string,
  name: r.name as string,
  color: r.color as string,
  order: r.sort as number,
  archivedAt: (r.archived_at as string) ?? null,
})

export const toInbox = (r: Row): InboxItem => ({
  id: r.id as string,
  text: r.text as string,
  url: (r.url as string) ?? null,
  createdAt: r.created_at as string,
  processedAt: (r.processed_at as string) ?? null,
  convertedTo: r.converted_id ? { kind: 'task', id: r.converted_id as string } : null,
})

export const toTask = (r: Row): Task => ({
  id: r.id as string,
  workspaceId: r.workspace_id as string,
  title: r.title as string,
  notes: (r.notes as string) ?? '',
  status: r.status as TaskStatus,
  dueDate: (r.due_date as string) ?? null,
  scheduledDate: (r.scheduled_date as string) ?? null,
  someday: !!r.someday,
  focusDate: (r.focus_date as string) ?? null,
  estimateMin: (r.estimate_min as number) ?? null,
  waitingReason: (r.waiting_reason as string) ?? null,
  sourceInboxId: (r.source_inbox_id as string) ?? null,
  createdAt: r.created_at as string,
  updatedAt: r.updated_at as string,
  completedAt: (r.completed_at as string) ?? null,
  archivedAt: (r.archived_at as string) ?? null,
})

const TASK_COLUMNS: Record<string, string> = {
  workspaceId: 'workspace_id',
  title: 'title',
  notes: 'notes',
  status: 'status',
  dueDate: 'due_date',
  scheduledDate: 'scheduled_date',
  someday: 'someday',
  focusDate: 'focus_date',
  estimateMin: 'estimate_min',
  waitingReason: 'waiting_reason',
  completedAt: 'completed_at',
  archivedAt: 'archived_at',
}

export function taskPatchToRow(patch: Partial<Task>): Row {
  const row: Row = {}
  for (const [k, v] of Object.entries(patch)) {
    const col = TASK_COLUMNS[k]
    if (col) row[col] = v
  }
  return row
}

export const DEFAULT_WORKSPACES = [
  { name: 'LightsOn', color: '#8DB81E', sort: 0 },
  { name: 'Kepler', color: '#1E9E6A', sort: 1 },
  { name: 'Persoonlijk', color: '#3D6FE0', sort: 2 },
]

export const nowIso = () => new Date().toISOString()

/** Lokale datum als JJJJ-MM-DD, zonder verschuiving door tijdzones. */
export function dayKey(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + n))
}
