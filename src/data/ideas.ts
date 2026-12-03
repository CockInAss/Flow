export type IdeaKind = 'reference' | 'opportunity' | 'learning'

export interface Idea {
  id: string
  workspaceId: string
  kind: IdeaKind
  title: string
  url: string | null
  note: string
  category: string | null
  stage: string | null
  createdAt: string
  updatedAt: string
  archivedAt: string | null
}

type Row = Record<string, unknown>

export const toIdea = (r: Row): Idea => ({
  id: r.id as string,
  workspaceId: r.workspace_id as string,
  kind: r.kind as IdeaKind,
  title: r.title as string,
  url: (r.url as string) ?? null,
  note: (r.note as string) ?? '',
  category: (r.category as string) ?? null,
  stage: (r.stage as string) ?? null,
  createdAt: r.created_at as string,
  updatedAt: r.updated_at as string,
  archivedAt: (r.archived_at as string) ?? null,
})

const COLUMNS: Record<string, string> = {
  workspaceId: 'workspace_id',
  title: 'title',
  url: 'url',
  note: 'note',
  category: 'category',
  stage: 'stage',
  archivedAt: 'archived_at',
}

export function ideaPatchToRow(patch: Partial<Idea>): Row {
  const row: Row = {}
  for (const [k, v] of Object.entries(patch)) if (COLUMNS[k]) row[COLUMNS[k]] = v
  return row
}

export const CATEGORIES = ['Van Dennis', 'Concept', 'Hook', 'Transitie', 'Montage', 'Motion', 'Camera', 'AI-techniek', 'Muziek en geluid', 'Businessidee']

export const STAGES: Record<'opportunity' | 'learning', { id: string; label: string }[]> = {
  opportunity: [
    { id: 'interesting', label: 'Interessant' },
    { id: 'research', label: 'Uitzoeken' },
    { id: 'to_growzy', label: 'Naar Growzy' },
    { id: 'parked', label: 'Geparkeerd' },
  ],
  learning: [
    { id: 'to_learn', label: 'Te leren' },
    { id: 'doing', label: 'Bezig' },
    { id: 'testing', label: 'Testen' },
    { id: 'applied', label: 'Toegepast' },
  ],
}

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)
  return m?.[1] ?? null
}

/** Automatische voorvertoning waar dat zonder externe dienst kan. Nu alleen YouTube. */
export function thumbnailFor(url: string | null): string | null {
  if (!url) return null
  const id = youtubeId(url)
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null
}

export function sourceName(url: string | null): string {
  if (!url) return 'Notitie'
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    if (host.includes('instagram')) return 'Instagram'
    if (host.includes('tiktok')) return 'TikTok'
    if (host.includes('youtu')) return 'YouTube'
    if (host.includes('vimeo')) return 'Vimeo'
    return host
  } catch {
    return 'Link'
  }
}
