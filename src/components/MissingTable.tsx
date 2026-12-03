import { Card } from './ui'

/** Melding wanneer de databasetabel voor dit onderdeel nog niet is aangemaakt. */
export default function MissingTable({ file }: { file: string }) {
  return (
    <Card>
      <p className="m-0 py-4 text-[15px]">
        Dit onderdeel heeft nog een tabel in de database nodig. Voer in Supabase het bestand <code className="font-bold">{file}</code> uit via de SQL Editor en herlaad
        daarna deze pagina.
      </p>
    </Card>
  )
}
