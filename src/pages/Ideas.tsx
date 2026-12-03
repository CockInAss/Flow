import { useState, type FormEvent } from 'react'
import IdeaEditor from '../components/IdeaEditor'
import IdeaTabs from '../components/IdeaTabs'
import MissingTable from '../components/MissingTable'
import { Card, Empty, PageTitle } from '../components/ui'
import { Dot, WorkspaceFilter, useWorkspaces } from '../components/workspace'
import { CATEGORIES, sourceName, thumbnailFor, type Idea } from '../data/ideas'
import { useStore } from '../data/store'

function IdeaCard({ idea, onOpen }: { idea: Idea; onOpen: () => void }) {
  const { byId } = useWorkspaces()
  const ws = byId.get(idea.workspaceId)
  const thumb = thumbnailFor(idea.url)
  return (
    <button type="button" onClick={onOpen} className="flex w-full flex-col gap-2.5 rounded-[20px] border-0 bg-surface p-2 text-left text-ink shadow-sm">
      {thumb ? (
        <div className="relative aspect-video overflow-hidden rounded-[14px] bg-sunken">
          <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute top-2 left-2 rounded-lg bg-surface px-2 py-0.5 text-[11px] font-bold">{sourceName(idea.url)}</span>
        </div>
      ) : (
        <div className="flex min-h-36 flex-col justify-between gap-3 rounded-[14px] bg-sunken p-4">
          <span className="text-[11px] font-bold text-muted">{sourceName(idea.url)}</span>
          <span className="font-display text-lg leading-tight font-bold sm:text-xl tracking-tight [overflow-wrap:anywhere]">{idea.title}</span>
        </div>
      )}
      <div className="flex flex-col gap-1 px-1.5 pb-1.5">
        {thumb && <span className="text-[15px] leading-tight font-bold [overflow-wrap:anywhere]">{idea.title}</span>}
        {idea.note && <span className="line-clamp-2 text-[13px] text-muted">{idea.note}</span>}
        <span className="flex items-center gap-1.5 text-xs text-muted">
          {ws && <Dot color={ws.color} />}
          {idea.category ?? 'Geen categorie'}
        </span>
      </div>
    </button>
  )
}

export default function Ideas() {
  const { ideas, ideasMissing, loading, createIdea } = useStore()
  const { current, workspaces } = useWorkspaces()
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [cat, setCat] = useState('Alles')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Idea | null>(null)
  const [newUrl, setNewUrl] = useState('')

  const q = query.trim().toLowerCase()
  const list = ideas
    .filter((i) => i.kind === 'reference')
    .filter((i) => current === 'all' || i.workspaceId === current)
    .filter((i) => cat === 'Alles' || i.category === cat)
    .filter((i) => !q || [i.title, i.note, i.url ?? '', i.category ?? ''].join(' ').toLowerCase().includes(q))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  async function add(e: FormEvent) {
    e.preventDefault()
    const text = newUrl.trim()
    if (!text) return
    const url = text.match(/https?:\/\/\S+/)?.[0] ?? null
    const wsId = current !== 'all' ? current : workspaces[0]?.id
    if (!wsId) return
    await createIdea({ kind: 'reference', workspaceId: wsId, title: url ? text.replace(url, '').trim() || sourceName(url) : text, url, category: cat === 'Alles' ? null : cat })
    setNewUrl('')
  }

  return (
    <div className="max-w-6xl">
      <IdeaTabs />
      <PageTitle aside={<WorkspaceFilter />}>Ideeën</PageTitle>

      {ideasMissing ? (
        <MissingTable file="supabase/migrations/002_ideeen.sql" />
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <form onSubmit={add} className="flex min-w-0 flex-1 basis-80 items-center gap-2 rounded-full bg-surface py-1 pr-1 pl-5 shadow-sm">
              <label htmlFor="new-idea" className="sr-only">
                Nieuw idee
              </label>
              <input
                id="new-idea"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="Plak een link of typ een idee"
                className="h-11 min-w-0 flex-1 border-0 bg-transparent text-[15px] outline-none placeholder:text-muted"
              />
              <button type="submit" disabled={!newUrl.trim()} className="h-11 rounded-full border-0 bg-ink px-5 text-sm font-bold text-surface disabled:opacity-40">
                Voeg toe
              </button>
            </form>
            <label htmlFor="idea-search" className="sr-only">
              Zoeken
            </label>
            <input
              id="idea-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Zoek op titel, notitie of link"
              className="h-[52px] flex-1 basis-56 rounded-full border-0 bg-surface px-5 text-[15px] shadow-sm outline-none placeholder:text-muted"
            />
            <div className="flex gap-1 rounded-full bg-surface p-1 shadow-sm" role="group" aria-label="Weergave">
              {(['grid', 'list'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`h-11 rounded-full border-0 px-4 text-[13px] font-bold ${view === v ? 'bg-sunken' : 'bg-transparent'}`}
                >
                  {v === 'grid' ? 'Galerij' : 'Lijst'}
                </button>
              ))}
            </div>
          </div>

          <div className="-mx-5 mb-5 flex gap-1.5 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Categorie">
            {['Alles', ...CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={`h-9 shrink-0 rounded-full border px-3.5 text-[13px] font-medium ${cat === c ? 'border-ink bg-ink text-surface' : 'border-edge bg-surface text-ink'}`}
              >
                {c}
              </button>
            ))}
          </div>

          {!loading && list.length === 0 && (
            <Card>
              <Empty>Nog niets hier. Plak hierboven een link, of stuur iets via de Inbox.</Empty>
            </Card>
          )}

          {view === 'grid' ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
              {list.map((i) => (
                <IdeaCard key={i.id} idea={i} onOpen={() => setOpen(i)} />
              ))}
            </div>
          ) : (
            list.length > 0 && (
              <Card>
                {list.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => setOpen(i)}
                    className="flex min-h-14 w-full flex-wrap items-center gap-x-4 gap-y-1 border-0 border-b border-line bg-transparent py-2 text-left text-ink last:border-b-0"
                  >
                    <span className="min-w-0 flex-1 basis-52 font-bold">{i.title}</span>
                    <span className="text-[13px] text-muted">{i.category ?? 'Geen categorie'}</span>
                    <span className="text-[13px] text-muted">{sourceName(i.url)}</span>
                  </button>
                ))}
              </Card>
            )
          )}
          <p className="mt-5 text-[13px] text-muted">Van YouTube-links verschijnt de voorvertoning vanzelf. Voor Instagram en TikTok volgt later een eigen afbeelding.</p>
        </>
      )}

      {open && <IdeaEditor key={open.id} idea={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
