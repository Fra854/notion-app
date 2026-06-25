# Life App

App web (PWA) personale collegata in tempo reale a un workspace Notion. Composta da:

- `server/` — backend Node/Express che fa da ponte verso le Notion API (lettura e scrittura).
- `web/` — frontend React (Vite) pensato per l'uso da telefono, con tema chiaro/scuro automatico.

## Setup

1. Crea un'integrazione su [notion.so/my-integrations](https://www.notion.so/my-integrations) e condividila con le pagine Notion che vuoi collegare.
2. Copia `server/.env.example` in `server/.env` e compila `NOTION_TOKEN` e gli ID dei database (li trovi dall'URL della pagina/database su Notion).
3. Installa le dipendenze e avvia:

```bash
cd server && npm install && npm run dev
cd web && npm install && npm run dev
```

4. Apri `http://localhost:5173` (o l'IP locale del computer per usarlo da telefono sulla stessa rete).

## Nota

`server/.env` contiene il token Notion ed è escluso dal repository tramite `.gitignore`. Non commitarlo mai.
