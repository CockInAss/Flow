import { useLiveQuery } from 'dexie-react-hooks'
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { db, type Workspace } from '../data/db'

interface Ctx {
  /** 'all' of de id van een werkruimte. */
  current: string
  setCurrent: (id: string) => void
  workspaces: Workspace[]
  byId: Map<string, Workspace>
}

const WorkspaceContext = createContext<Ctx | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState('all')
  const list = useLiveQuery(() => db.workspaces.orderBy('order').toArray(), [])
  const value = useMemo<Ctx>(() => {
    const workspaces = (list ?? []).filter((w) => !w.archivedAt)
    return { current, setCurrent, workspaces, byId: new Map(workspaces.map((w) => [w.id, w])) }
  }, [current, list])
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}

export function useWorkspaces(): Ctx {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error('WorkspaceProvider ontbreekt')
  return ctx
}

export function Dot({ color }: { color: string }) {
  return <span aria-hidden="true" className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
}

export function WorkspaceFilter() {
  const { current, setCurrent, workspaces } = useWorkspaces()
  const options = [{ id: 'all', name: 'Alles', color: '#0B0C08' }, ...workspaces]
  return (
    <div className="flex flex-wrap gap-1 rounded-3xl bg-surface p-1 shadow-sm" role="group" aria-label="Werkruimte">
      {options.map((w) => (
        <button
          key={w.id}
          type="button"
          aria-pressed={current === w.id}
          onClick={() => setCurrent(w.id)}
          className={`flex h-9 items-center gap-2 rounded-full border-0 px-3.5 text-[13px] font-medium ${current === w.id ? 'bg-sunken' : 'bg-transparent'}`}
        >
          <Dot color={w.color} />
          {w.name}
        </button>
      ))}
    </div>
  )
}
