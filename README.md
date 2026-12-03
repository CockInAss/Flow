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
| Online database en inloggen (Supabase) | Nog niet, gegevens staan nu alleen in deze browser |
| Ideeën, Kansen, Leren | Stap 3 |
| Producties, Agenda | Stap 4 |
| Slimme capture met AI | Daarna |

## Gegevens

Gegevens staan voorlopig in de browser (IndexedDB, via Dexie). Het model in `src/data/db.ts`
is al relationeel opgezet, met vaste id's, werkruimtes en tijdstempels, zodat de overstap naar
Supabase geen herontwerp vraagt. Zet nog geen echte gegevens in deze versie: ze staan op één
toestel en er is nog geen back-up.

## Techniek

React, TypeScript, Vite, Tailwind CSS, Dexie. Lettertypes: Bricolage Grotesque en Satoshi.
