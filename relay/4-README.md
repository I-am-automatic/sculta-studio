# Sculta relay

One small service so Instinct can hand a model to the phone app. Two endpoints, token
protected, no UI, nothing else answers.

| Endpoint | Who calls it | What it does |
|---|---|---|
| `POST /api/push` | the agent (write token) | stores the latest Sculta-Pipe script for a device id |
| `GET /api/pull?device=<id>` | the app (read token) | returns `{rev, code, note, updatedAt}` |

Anything else returns 404. There is no listing endpoint, so a device id is only readable
by someone who already knows it and holds the read token.

## Storage

Default is a table in Supabase (`schema.sql`). The adapter lives in `lib/store.js`; swapping
to another store means adding one object with `get(device)` and `put(device, {code, note})`.
`STORAGE=memory` keeps everything in RAM, for local testing only.

## Environment

| Name | Meaning |
|---|---|
| `READ_TOKEN` | random 32-byte hex string; goes into the app |
| `WRITE_TOKEN` | random 32-byte hex string; stays with the agent |
| `SUPABASE_URL` | e.g. `https://xxxx.supabase.co` |
| `SUPABASE_SERVICE_KEY` | service role key (server side only, never in the app) |
| `STORAGE` | `supabase` (default) or `memory` |

Generate tokens with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

## Local test

```bash
STORAGE=memory READ_TOKEN=read123 WRITE_TOKEN=write123 node relay/dev-server.mjs
curl -s -X POST localhost:8787/api/push -H 'Authorization: Bearer write123' \
  -H 'content-type: application/json' \
  -d '{"device":"phone-abc123","code":"units(\"mm\")\nbase = box(60,40,8)","note":"first model"}'
curl -s 'localhost:8787/api/pull?device=phone-abc123' -H 'Authorization: Bearer read123'
```

## Deploy (Vercel, on the owner's account)

1. Create the project from this folder (`vercel link`, then `vercel deploy`), or import the
   repo and set the root directory to `relay`.
2. Add the environment variables above in the project settings (Production and Preview).
3. Run `schema.sql` in the Supabase SQL editor.
4. Endpoints become `https://<project>.vercel.app/api/push` and `/api/pull`.

The app only needs the `/api/pull` URL and the read token; it never sees the write token or
the Supabase key.
