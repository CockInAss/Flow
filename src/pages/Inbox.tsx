import { useState, type FormEvent } from 'react'
import { Card, Empty, PageTitle } from '../components/ui'
import { Dot, useWorkspaces } from '../components/workspace'
import { useStore } from '../data/store'

export default function Inbox() {
  const [text, setText] = useState('')
  const { workspaces, current } = useWorkspaces()
  const { inbox, loading, captureToInbox, archiveInboxItem, inboxToTask } = useStore()
  const [busy, setBusy] = useState('')
  const items = loading ? undefined : [...inbox].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const count = items?.length ?? 0

  async function submit(e: FormEvent) {
    e.preventDefault()
    await captureToInbox(text)
    setText('')
  }

  return (
    <div className="max-w-3xl">
      <PageTitle aside={<span className="text-sm text-muted">{count} te sorteren</span>}>Inbox</PageTitle>

      <form onSubmit={submit} className="mb-5 flex flex-wrap items-center gap-3 rounded-3xl bg-surface px-5 py-4 shadow-sm">
        <label htmlFor="capture" className="sr-only">
          Snel vastleggen
        </label>
        <input
          id="capture"
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Typ iets of plak een link"
          className="h-11 min-w-0 flex-1 basis-60 border-0 bg-transparent text-lg text-ink outline-none placeholder:text-muted"
        />
        <button type="submit" disabled={!text.trim()} className="h-11 rounded-full border-0 bg-ink px-5 text-sm font-bold text-surface disabled:opacity-40">
          Bewaar
        </button>
      </form>

      {items && count === 0 && (
        <Card>
          <Empty>Inbox is leeg. Alles staat op zijn plek.</Empty>
        </Card>
      )}

      <div className="flex flex-col gap-3">
        {items?.map((item) => (
          <Card key={item.id}>
            <p className="m-0 text-[17px] font-bold break-words whitespace-pre-wrap">{item.text}</p>
            {item.url && (
              <a href={item.url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-[13px] text-muted">
                {item.url}
              </a>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-muted">Maak taak in</span>
              {workspaces.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  disabled={busy === item.id}
                  onClick={async () => {
                    setBusy(item.id)
                    await inboxToTask(item.id, w.id)
                    setBusy('')
                  }}
                  className={`flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium ${current === w.id ? 'border-ink bg-ink text-surface' : 'border-edge bg-surface text-ink'} disabled:opacity-40`}
                >
                  <Dot color={w.color} />
                  {w.name}
                </button>
              ))}
              <button type="button" onClick={() => archiveInboxItem(item.id)} className="ml-auto h-11 rounded-full border border-edge bg-surface px-4 text-sm font-medium text-muted">
                Archiveer
              </button>
            </div>
          </Card>
        ))}
      </div>

      <p className="mt-5 text-[13px] text-muted">Sorteren naar Ideeën, Kansen en Leren volgt in stap 3. Slimme voorstellen met AI komen daarna.</p>
    </div>
  )
}
