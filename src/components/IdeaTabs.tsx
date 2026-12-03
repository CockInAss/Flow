import { NavLink } from 'react-router-dom'

/** Op iPhone vallen Kansen en Leren onder Ideeën. Op desktop hebben ze een eigen menupunt. */
export default function IdeaTabs() {
  const tabs = [
    { to: '/ideeen', label: 'Bibliotheek' },
    { to: '/kansen', label: 'Kansen' },
    { to: '/leren', label: 'Leren' },
  ]
  return (
    <nav aria-label="Ideeën" className="mb-4 grid grid-cols-3 gap-1 rounded-3xl bg-surface p-1 shadow-sm md:hidden">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          className={({ isActive }) => `flex h-11 items-center justify-center rounded-full text-sm font-bold text-ink no-underline ${isActive ? 'bg-sunken' : ''}`}
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}
