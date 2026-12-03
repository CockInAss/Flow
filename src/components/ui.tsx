import type { ReactNode } from 'react'

export function PageTitle({ children, aside, eyebrow }: { children: ReactNode; aside?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end gap-3">
      <div className="flex-1 basis-60">
        {eyebrow && <p className="m-0 mb-2 text-sm text-muted">{eyebrow}</p>}
        <h1 className="m-0 font-display text-[40px] leading-[0.95] font-extrabold tracking-[-0.035em] md:text-[52px]">{children}</h1>
      </div>
      {aside}
    </div>
  )
}

export function Card({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-white/70 bg-surface px-4 py-4 md:rounded-[28px] md:px-6 md:py-5 shadow-[var(--shadow-card)] ${className}`}>
      {(title || action) && (
        <div className="mb-2 flex items-center justify-between gap-3">
          {title && <h2 className="m-0 text-[13px] font-bold tracking-[0.02em] text-muted uppercase">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="m-0 py-3 text-[15px] text-muted">{children}</p>
}
