import { useState, type FormEvent } from 'react'
import IdeaEditor from '../components/IdeaEditor'
import IdeaTabs from '../components/IdeaTabs'
import MissingTable from '../components/MissingTable'
import { PageTitle } from '../components/ui'
import { Dot, WorkspaceFilter, useWorkspaces } from '../components/workspace'
import { STAGES, type Idea } from '../data/ideas'
import { useStore } from '../data/store'

const COPY = {
  opportunity: {
    title: 'Kansen',
    sub: 'Bedrijven die interessant kunnen zijn. Contact en opvolging gebeuren in Growzy.',
    placeholder: 'Nieuwe kans, bijvoorbeeld een bedrijfsnaam',
    foot: 'Een kans in Naar Growzy is klaar om over te zetten. Flow houdt zelf geen salespipeline bij.',
  },
  learning: {
    title: 'Leren',
    sub: 'Cursussen, technieken en experimenten. Zonder haast, wel met een volgende stap.',
    placeholder: 'Nieuw leerpunt, bijvoorbeeld een cursus of techniek',
    foot: 'Zet in de notitie wat de volgende stap is, zodat je weet waar je verder gaat.',
  },
}

export default function Board({ kind }: { kind: 'opportunity' | 'learning' }) {
  const { ideas, ideasMissing, createIdea, updateIdea } = useStore()
  const { current, workspaces, byId } = useWorkspaces()
  const [title, setTitle] = useState('')
  const [open, setOpen] = useState<Idea | null>(null)
  const stages = STAGES[kind]
  const copy = COPY[kind]

  const mine = ideas.filter((i) => i.kind === kind && (current === 'all' || i.workspaceId === current))

  async function add(e: FormEvent) {
    e.preventDefault()
    const wsId = current !== 'all' ? current : workspaces[0]?.id
    if (!title.trim() || !wsId) return
    await createIdea({ kind, workspaceId: wsId, title, stage: stages[0].id })
    setTitle('')
  }

  return (
    <div>
      <IdeaTabs />
      <PageTitle aside={<WorkspaceFilter />}>{copy.title}</PageTitle>
      <p className="-mt-3 mb-5 max-w-2xl text-[15px] text-muted">{copy.sub}</p>

      {ideasMissing ? (
        <MissingTable file="supabase/migrations/002_ideeen.sql" />
      ) : (
        <>
          <form onSubmit={add} className="mb-5 flex max-w-2xl items-center gap-2 rounded-full bg-surface py-1 pr-1 pl-5 shadow-sm">
            <label htmlFor={`new-${kind}`} className="sr-only">
              {copy.placeholder}
            </label>
            <input
              id={`new-${kind}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={copy.placeholder}
              className="h-11 min-w-0 flex-1 border-0 bg-transparent text-[15px] outline-none placeholder:text-muted"
            />
            <button type="submit" disabled={!title.trim()} className="h-11 rounded-full border-0 bg-ink px-5 text-sm font-bold text-surface disabled:opacity-40">
              Voeg toe
            </button>
          </form>

          <div className="overflow-x-auto pb-2">
            <div className="grid min-w-[920px] grid-cols-4 gap-3.5">
              {stages.map((s, idx) => {
                const cards = mine.filter((i) => (i.stage ?? stages[0].id) === s.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
                const next = stages[idx + 1]
                return (
                  <section key={s.id} aria-label={s.label} className="flex min-h-96 flex-col gap-2.5 rounded-[20px] bg-sunken p-3">
                    <h2 className="m-0 flex justify-between px-1.5 pt-0.5 text-[13px] font-bold">
                      {s.label}
                      <span className="font-medium text-muted">{cards.length}</span>
                    </h2>
                    {cards.map((c) => {
                      const ws = byId.get(c.workspaceId)
                      return (
                        <article key={c.id} className="flex flex-col gap-1.5 rounded-2xl bg-surface p-3.5 shadow-sm">
                          <button type="button" onClick={() => setOpen(c)} className="border-0 bg-transparent p-0 text-left text-base leading-tight font-bold text-ink [overflow-wrap:anywhere]">
                            {c.title}
                          </button>
                          {c.note && <p className="m-0 line-clamp-3 text-[13px] text-muted">{c.note}</p>}
                          <span className="flex items-center gap-1.5 text-xs text-muted">
                            {ws && <Dot color={ws.color} />}
                            {ws?.name}
                          </span>
                          {next && (
                            <button
                              type="button"
                              onClick={() => updateIdea(c.id, { stage: next.id })}
                              className="mt-1 h-9 self-start rounded-full border border-ink bg-surface px-3.5 text-xs font-bold text-ink"
                            >
                              Naar {next.label}
                            </button>
                          )}
                        </article>
                      )
                    })}
                  </section>
                )
              })}
            </div>
          </div>
          <p className="mt-4 text-[13px] text-muted">{copy.foot}</p>
        </>
      )}

      {open && <IdeaEditor key={open.id} idea={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
