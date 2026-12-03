import Dexie, { type EntityTable } from 'dexie'

// Gegevensmodel van Flow. Elk record heeft een vaste id, een werkruimte en tijdstempels,
// zodat de overstap naar een online database (Supabase/Postgres) geen herontwerp vraagt.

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
  /** Gevuld zodra het item gesorteerd of gearchiveerd is. */
  processedAt: string | null
  /** Waar het item naartoe ging, zodat er geen dubbels ontstaan. */
  convertedTo: { kind: 'task'; id: string } | null
}

export interface Task {
  id: string
  workspaceId: string
  title: string
  notes: string
  status: TaskStatus
  /** Deadline, los van wanneer je eraan werkt. Formaat JJJJ-MM-DD. */
  dueDate: string | null
  /** Dag waarop je de taak wil doen. Formaat JJJJ-MM-DD. */
  scheduledDate: string | null
  /** Ooit, zonder datum. */
  someday: boolean
  /** Dag waarvoor dit een focuspunt is. Formaat JJJJ-MM-DD. */
  focusDate: string | null
  estimateMin: number | null
  waitingReason: string | null
  sourceInboxId: string | null
  createdAt: string
  updatedAt: string
  completedAt: string | null
  archivedAt: string | null
}

export const db = new Dexie('flow') as Dexie & {
  workspaces: EntityTable<Workspace, 'id'>
  inbox: EntityTable<InboxItem, 'id'>
  tasks: EntityTable<Task, 'id'>
}

db.version(1).stores({
  workspaces: 'id, order',
  inbox: 'id, createdAt, processedAt',
  tasks: 'id, workspaceId, status, dueDate, scheduledDate, focusDate',
})

export const DEFAULT_WORKSPACES: Workspace[] = [
  { id: 'ws-lightson', name: 'LightsOn', color: '#8DB81E', order: 0, archivedAt: null },
  { id: 'ws-kepler', name: 'Kepler', color: '#1E9E6A', order: 1, archivedAt: null },
  { id: 'ws-persoonlijk', name: 'Persoonlijk', color: '#3D6FE0', order: 2, archivedAt: null },
]

db.on('populate', async () => {
  await db.workspaces.bulkAdd(DEFAULT_WORKSPACES)
})

export const newId = () => crypto.randomUUID()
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
