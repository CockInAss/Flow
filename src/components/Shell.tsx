import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useStore } from '../data/store'
import { Dot, WorkspaceProvider, useWorkspaces } from './workspace'

const ICONS: Record<string, ReactNode> = {
  '/': <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />,
  '/inbox': <path d="M4 13h4l1.5 2.5h5L16 13h4M5.5 5h13L21 13v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5l2.5-8Z" />,
  '/taken': <path d="M8.5 12.5l2.5 2.5 4.5-5.5M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />,
  '/ideeen': <path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z" />,
  '/producties': <path d="M4 4h4.5v16H4zM9.75 4h4.5v10h-4.5zM15.5 4H20v13h-4.5z" />,
  '/kansen': <path d="M4 18 9 12l3.5 3L20 6M14 6h6v6" />,
  '/leren': <path d="M3 9 12 4l9 5-9 5-9-5ZM7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5" />,
  '/agenda': <path d="M4 9h16M8 3v4M16 3v4M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />,
}

function Icon({ to }: { to: string }) {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {ICONS[to]}
    </svg>
  )
}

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

function Sidebar() {
  const { inbox, signOut, session } = useStore()
  const { workspaces, current, setCurrent } = useWorkspaces()
  const options = [{ id: 'all', name: 'Alle werkruimtes', color: '#0B0C08' }, ...workspaces]
  return (
    <aside className="sticky top-0 hidden h-screen w-[244px] shrink-0 flex-col gap-7 border-r border-line/80 px-4 py-7 md:flex">
      <div className="flex items-center gap-2.5 px-3">
        <span aria-hidden="true" className="h-3 w-3 rounded-full bg-lime ring-4 ring-lime/25" />
        <span className="font-display text-[24px] font-extrabold tracking-[-0.04em]">Flow</span>
      </div>

      <NavLink
        to="/inbox"
        className="flex h-11 items-center justify-between rounded-2xl bg-ink px-4 text-sm font-bold text-surface no-underline shadow-[var(--shadow-card)]"
      >
        Vastleggen
        <span className="text-lg leading-none text-lime">+</span>
      </NavLink>

      <nav className="flex flex-col gap-0.5" aria-label="Hoofdmenu">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === '/'}
            className={({ isActive }) =>
              `relative flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] no-underline ${isActive ? 'bg-surface font-bold text-ink shadow-[var(--shadow-card)]' : 'font-medium text-ink/75 hover:bg-surface/60 hover:text-ink'}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span aria-hidden="true" className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-lime" />}
                <Icon to={n.to} />
                <span className="flex-1">{n.label}</span>
                {n.to === '/inbox' && inbox.length > 0 && (
                  <span className="min-w-6 rounded-full bg-lime px-1.5 py-0.5 text-center text-[11px] font-bold text-ink">{inbox.length}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-0.5" role="group" aria-label="Werkruimte">
        <span className="mb-1.5 px-3 text-[11px] font-bold tracking-[0.08em] text-muted uppercase">Werkruimte</span>
        {options.map((w) => (
          <button
            key={w.id}
            type="button"
            aria-pressed={current === w.id}
            onClick={() => setCurrent(w.id)}
            className={`flex h-9 items-center gap-3 rounded-xl border-0 px-3 text-left text-[13px] ${current === w.id ? 'bg-surface font-bold text-ink' : 'bg-transparent font-medium text-ink/75 hover:bg-surface/60'}`}
          >
            {w.id === 'all' ? <span aria-hidden="true" className="h-2 w-2 rounded-full border border-ink" /> : <Dot color={w.color} />}
            {w.name}
          </button>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-1 px-3 text-xs text-muted">
        <span className="truncate">{session.user.email}</span>
        <button type="button" onClick={signOut} className="h-8 self-start border-0 bg-transparent p-0 text-xs text-muted underline">
          Uitloggen
        </button>
      </div>
    </aside>
  )
}

function BottomNav() {
  const { pathname } = useLocation()
  const ideaArea = ['/ideeen', '/kansen', '/leren'].includes(pathname)
  return (
    <nav
      aria-label="Hoofdmenu"
      className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface/95 px-2 pt-2 pb-[max(env(safe-area-inset-bottom),12px)] backdrop-blur md:hidden"
    >
      {NAV.filter((n) => n.mobile).map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.to === '/'}
          className={({ isActive }) =>
            `flex h-[52px] flex-col items-center justify-center gap-1 text-[11px] font-bold no-underline ${isActive || (n.to === '/ideeen' && ideaArea) ? 'text-ink' : 'text-muted'}`
          }
        >
          {({ isActive }) => (
            <>
              <span className={`flex h-7 w-12 items-center justify-center rounded-full ${isActive || (n.to === '/ideeen' && ideaArea) ? 'bg-lime' : ''}`}>
                <Icon to={n.to} />
              </span>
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
      className="fixed right-5 bottom-[calc(env(safe-area-inset-bottom)+92px)] z-20 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-ink text-lime shadow-[var(--shadow-lift)] md:hidden"
    >
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
    </NavLink>
  )
}

function Status() {
  const { loading, error } = useStore()
  if (error)
    return (
      <p role="alert" className="m-0 mb-5 rounded-2xl bg-[#FBDCD8] px-4 py-3 text-sm text-[#7A1F16]">
        {error}
      </p>
    )
  if (loading) return <p className="m-0 mb-5 text-sm text-muted">Gegevens laden</p>
  return null
}

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <WorkspaceProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="min-w-0 flex-1 px-5 pt-8 pb-36 md:px-12 md:pt-12 md:pb-16">
          <div className="mx-auto w-full max-w-[1240px]">
            <Status />
            {children}
          </div>
        </main>
      </div>
      <CaptureButton />
      <BottomNav />
    </WorkspaceProvider>
  )
}
