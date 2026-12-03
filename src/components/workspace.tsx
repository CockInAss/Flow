import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Workspace } from '../data/db'
import { useStore } from '../data/store'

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
  const { workspaces } = useStore()
  const value = useMemo<Ctx>(() => ({ current, setCurrent, workspaces, byId: new Map(workspaces.map((w) => [w.id, w])) }), [current, workspaces])
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}

export function useWorkspaces(): Ctx {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error('WorkspaceProvider ontbreekt')
  return ctx
}

export function Dot({ color, size = 8 }: { color: string; size?: number }) {
  return <span aria-hidden="true" className="inline-block shrink-0 rounded-full" style={{ background: color, width: size, height: size }} />
}

/** Werkruimtefilter op iPhone. Op desktop zit dezelfde keuze in de zijbalk. */
export function WorkspaceFilter() {
  const { current, setCurrent, workspaces } = useWorkspaces()
  const options = [{ id: 'all', name: 'Alles', color: '#0B0C08' }, ...workspaces]
  return (
    <div className="-mx-5 flex w-[calc(100%+40px)] gap-1.5 overflow-x-auto px-5 pb-1 md:hidden" role="group" aria-label="Werkruimte">
      {options.map((w) => (
        <button
          key={w.id}
          type="button"
          aria-pressed={current === w.id}
          onClick={() => setCurrent(w.id)}
          className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-bold ${current === w.id ? 'border-ink bg-ink text-surface' : 'border-edge bg-surface text-ink'}`}
        >
          {w.id !== 'all' && <Dot color={w.color} />}
          {w.name}
        </button>
      ))}
    </div>
  )
}
