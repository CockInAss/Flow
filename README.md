# Flow

Persoonlijke plannings- en ideeëntool van Ales. Werkt in de browser, op desktop en iPhone.

## Starten op je computer

```
npm install
npm run dev
```

## Controleren

```
npm run lint
npm run build
```

## Stand van de bouw

| Onderdeel | Status |
| --- | --- |
| Geraamte, menu, werkruimtes, LightsOn-stijl | Gebouwd |
| Inbox: vastleggen, taak maken, archiveren | Gebouwd |
| Taken: lijsten, afvinken, focuspunten | Gebouwd |
| Vandaag: focus, deadlines, wachten | Gebouwd |
| Online database en inloggen (Supabase) | Gebouwd, database moet eenmalig klaargezet worden |
| Ideeën, Kansen, Leren, sorteren vanuit Inbox | Gebouwd, migratie 002 nodig |
| Producties, Agenda | Stap 4 |
| Slimme capture met AI | Daarna |

## Gegevens

Gegevens staan in Supabase (Postgres, regio West-EU). Elke rij hoort bij één gebruiker en
Row Level Security zorgt dat niemand anders ze kan lezen. De databasestructuur staat in
`supabase/migrations/`. Een nieuw bestand daar voer je uit in de SQL Editor van Supabase.

De publishable key staat in `src/data/supabase.ts` en is bedoeld voor de browser. De secret key
en het databasewachtwoord komen nooit in deze repository.

## Techniek

React, TypeScript, Vite, Tailwind CSS, Supabase. Online via Cloudflare Pages. Lettertypes:
Bricolage Grotesque en Satoshi.
