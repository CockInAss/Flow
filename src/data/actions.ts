import { db, dayKey, newId, nowIso, type Task } from './db'

export const MAX_FOCUS = 3

export async function captureToInbox(raw: string): Promise<void> {
  const text = raw.trim()
  if (!text) return
  const url = text.match(/https?:\/\/\S+/)?.[0] ?? null
  await db.inbox.add({ id: newId(), text, url, createdAt: nowIso(), processedAt: null, convertedTo: null })
}

export async function archiveInboxItem(id: string): Promise<void> {
  await db.inbox.update(id, { processedAt: nowIso() })
}

export async function restoreInboxItem(id: string): Promise<void> {
  await db.inbox.update(id, { processedAt: null })
}

type NewTask = Partial<Pick<Task, 'dueDate' | 'scheduledDate' | 'someday' | 'estimateMin' | 'notes' | 'sourceInboxId'>> & {
  title: string
  workspaceId: string
}

export async function createTask(input: NewTask): Promise<string> {
  const id = newId()
  const now = nowIso()
  await db.tasks.add({
    id,
    workspaceId: input.workspaceId,
    title: input.title.trim(),
    notes: input.notes ?? '',
    status: 'todo',
    dueDate: input.dueDate ?? null,
    scheduledDate: input.scheduledDate ?? null,
    someday: input.someday ?? false,
    focusDate: null,
    estimateMin: input.estimateMin ?? null,
    waitingReason: null,
    sourceInboxId: input.sourceInboxId ?? null,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
    archivedAt: null,
  })
  return id
}

/** Maakt van een inbox-item precies één taak. De oorspronkelijke tekst blijft bewaard in de notities. */
export async function inboxToTask(inboxId: string, workspaceId: string): Promise<void> {
  await db.transaction('rw', db.inbox, db.tasks, async () => {
    const item = await db.inbox.get(inboxId)
    if (!item || item.convertedTo) return
    const title = item.text.split('\n')[0].slice(0, 140)
    const taskId = await createTask({
      title,
      workspaceId,
      scheduledDate: dayKey(),
      notes: item.text === title ? '' : item.text,
      sourceInboxId: item.id,
    })
    await db.inbox.update(inboxId, { processedAt: nowIso(), convertedTo: { kind: 'task', id: taskId } })
  })
}

export async function updateTask(id: string, patch: Partial<Task>): Promise<void> {
  await db.tasks.update(id, { ...patch, updatedAt: nowIso() })
}

export async function toggleDone(task: Task): Promise<void> {
  const done = task.status === 'done'
  await updateTask(task.id, { status: done ? 'todo' : 'done', completedAt: done ? null : nowIso() })
}

/** Zet of verwijdert een focuspunt voor vandaag. Geeft false terug als er al drie zijn. */
export async function toggleFocus(task: Task): Promise<boolean> {
  const today = dayKey()
  if (task.focusDate === today) {
    await updateTask(task.id, { focusDate: null })
    return true
  }
  const count = await db.tasks.where('focusDate').equals(today).count()
  if (count >= MAX_FOCUS) return false
  await updateTask(task.id, { focusDate: today, scheduledDate: task.scheduledDate ?? today, someday: false })
  return true
}

export async function archiveTask(id: string): Promise<void> {
  await updateTask(id, { archivedAt: nowIso() })
}
