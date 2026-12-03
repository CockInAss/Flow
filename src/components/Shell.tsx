import { useLiveQuery } from 'dexie-react-hooks'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { db } from '../data/db'
import { Dot, WorkspaceProvider, useWorkspaces } from './workspace'

const NAV = [
  { to: '/', label: 'Vandaag', mobile: true },
  { to: '/inbox', label: 'Inbox', mobile: false },
  { to: '/taken', label: 'Taken', mobile: true },
  { to: '/ideeen', label: 'Ideeën', mobile: true },
  { to: '/producties', label: 'Producties', mobile: true },
  { to: '/kansen', label: 'Kansen', mobile: false },
  { to: '/leren', label: 'Leren', mobile: false },
  { to: '/agenda', label: 'Agenda', mobile: true },
]

function useInboxCount(): number {
  return useLiveQuery(() => db.inbox.filter((i) => !i.processedAt).count(), []) ?? 0
}

function Sidebar() {
  const inboxCount = useInboxCount()
  const { workspaces } = useWorkspaces()
  return (
    <aside className="hidden w-52 shrink-0 flex-col gap-6 px-3 py-7 md:flex">
      <span className="px-3 font-display text-[22px] font-bold tracking-tight">Flow</span>
      <nav className="flex flex-col gap-0.5" aria-label="Hoofdmenu">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === '/'}
            className={({ isActive }) =>
              `flex h-[38px] items-center gap-3 rounded-xl px-3 text-sm no-underline ${isActive ? 'bg-surface font-bold text-ink' : 'font-medium text-ink'}`
            }
          >
            {({ isActive }) => (
              <>
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${isActive ? 'bg-lime ring-1 ring-ink/30' : 'bg-edge'}`} />
                <span className="flex-1">{n.label}</span>
                {n.to === '/inbox' && inboxCount > 0 && <span className="text-[13px] text-muted">{inboxCount}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="flex flex-col gap-2.5 px-3 text-sm">
        <span className="text-xs text-muted">Werkruimtes</span>
        {workspaces.map((w) => (
          <span key={w.id} className="flex items-center gap-2.5">
            <Dot color={w.color} />
            {w.name}
          </span>
        ))}
      </div>
    </aside>
  )
}

function BottomNav() {
  return (
    <nav
      aria-label="Hoofdmenu"
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface px-2 pt-2 pb-[max(env(safe-area-inset-bottom),12px)] md:hidden"
    >
      {NAV.filter((n) => n.mobile).map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.to === '/'}
          className={({ isActive }) =>
            `flex h-[52px] flex-col items-center justify-center gap-1.5 text-[11px] font-medium no-underline ${isActive ? 'text-ink' : 'text-muted'}`
          }
        >
          {({ isActive }) => (
            <>
              <span aria-hidden="true" className={`h-1 w-[22px] rounded-full ${isActive ? 'bg-lime ring-1 ring-ink/30' : 'bg-transparent'}`} />
              {n.label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

function CaptureButton() {
  return (
    <NavLink
      to="/inbox"
      aria-label="Snel vastleggen"
      className="fixed right-5 bottom-[calc(env(safe-area-inset-bottom)+92px)] z-20 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-ink text-surface shadow-lg md:hidden"
    >
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
    </NavLink>
  )
}

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <WorkspaceProvider>
      <div className="flex min-h-full">
        <Sidebar />
        <main className="min-w-0 flex-1 px-5 pt-7 pb-36 md:px-8 md:pb-10">{children}</main>
      </div>
      <CaptureButton />
      <BottomNav />
    </WorkspaceProvider>
  )
}
