import type { ReactNode } from 'react'

export function PageTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <h1 className="m-0 flex-1 basis-52 font-display text-4xl font-bold tracking-tight md:text-[32px]">{children}</h1>
      {aside}
    </div>
  )
}

export function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl bg-surface px-5 py-4 shadow-sm ${className}`}>
      {title && <h2 className="m-0 mb-1.5 text-[13px] font-medium text-muted">{title}</h2>}
      {children}
    </section>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="m-0 py-6 text-center text-[15px] text-muted">{children}</p>
}
