import { useState, type FormEvent } from 'react'
import { CATEGORIES, STAGES, type Idea } from '../data/ideas'
import { useStore } from '../data/store'
import { useWorkspaces } from './workspace'

/** Paneel om een idee, kans of leerpunt te bekijken en aan te passen. */
export default function IdeaEditor({ idea, onClose }: { idea: Idea; onClose: () => void }) {
  const { updateIdea } = useStore()
  const { workspaces } = useWorkspaces()
  const [title, setTitle] = useState(idea.title)
  const [url, setUrl] = useState(idea.url ?? '')
  const [note, setNote] = useState(idea.note)
  const [category, setCategory] = useState(idea.category ?? '')
  const [stage, setStage] = useState(idea.stage ?? '')
  const [workspaceId, setWorkspaceId] = useState(idea.workspaceId)
  const [saving, setSaving] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    await updateIdea(idea.id, {
      title: title.trim(),
      url: url.trim() || null,
      note,
      category: idea.kind === 'reference' ? category || null : idea.category,
      stage: idea.kind === 'reference' ? idea.stage : stage || idea.stage,
      workspaceId,
    })
    setSaving(false)
    onClose()
  }

  async function archive() {
    await updateIdea(idea.id, { archivedAt: new Date().toISOString() })
    onClose()
  }

  const field = 'h-11 rounded-2xl border border-edge bg-paper px-3.5 text-[15px]'

  return (
    <div className="fixed inset-0 z-30 flex justify-end bg-ink/25" onClick={onClose}>
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        aria-label="Idee bewerken"
        className="flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto bg-surface p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="m-0 font-display text-2xl font-bold tracking-tight">Bewerken</h2>
          <button type="button" onClick={onClose} aria-label="Sluiten" className="h-10 w-10 rounded-full border-0 bg-sunken text-lg">
            ×
          </button>
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Titel
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={field} />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Link
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className={field} />
        </label>

        {url && (
          <a href={url} target="_blank" rel="noreferrer" className="-mt-2 text-sm font-bold text-ink">
            Open de link
          </a>
        )}

        {idea.kind === 'reference' ? (
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Categorie
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
              <option value="">Geen</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Kolom
            <select value={stage} onChange={(e) => setStage(e.target.value)} className={field}>
              {STAGES[idea.kind].map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Werkruimte
          <select value={workspaceId} onChange={(e) => setWorkspaceId(e.target.value)} className={field}>
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Notitie
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={6}
            placeholder={idea.kind === 'reference' ? 'Wat maakt dit bruikbaar?' : 'Waarom interessant, en wat is de volgende stap?'}
            className="rounded-2xl border border-edge bg-paper px-3.5 py-3 text-[15px]"
          />
        </label>

        <div className="mt-auto flex gap-2 pt-2">
          <button type="submit" disabled={saving || !title.trim()} className="h-12 flex-1 rounded-full border-0 bg-ink text-[15px] font-bold text-surface disabled:opacity-50">
            Bewaar
          </button>
          <button type="button" onClick={archive} className="h-12 rounded-full border border-edge bg-surface px-5 text-[15px] font-medium text-muted">
            Archiveer
          </button>
        </div>
      </form>
    </div>
  )
}
