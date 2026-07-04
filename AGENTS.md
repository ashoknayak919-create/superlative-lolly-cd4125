# AGENTS.md

Overview for developers and AI agents working on this codebase.

## Project Overview

AutoTrack — an automotive retail CRM and lead-to-delivery journey tracker for passenger and commercial vehicle
dealerships. It captures leads from Facebook / Meta Business Lead Ads automatically, tracks each customer through
showroom visit, test drive, negotiation, booking, and delivery, and runs an automated WhatsApp follow-up sequence
at every stage. Built with TanStack Start and deployed on Netlify.

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Charts | Chart.js + react-chartjs-2 |
| Database | Netlify Database (managed Postgres) via Drizzle ORM |
| Scheduled jobs | Netlify Functions (cron) |
| Messaging | WhatsApp Cloud API (Meta Business) |
| Language | TypeScript |
| Deployment | Netlify |

## Directory Structure

```
db/
  schema.ts                  # Drizzle table definitions: leads, journeyEvents, bookings, deliveries, followups, webhookLogs
  index.ts                   # Drizzle client (Netlify Database adapter)
drizzle.config.ts            # drizzle-kit config, migrations output to netlify/database/migrations
netlify/
  functions/
    process-followups.mts    # Scheduled function (every 15 min): sends due WhatsApp follow-ups
  database/migrations/       # Auto-generated SQL migrations — do not hand-edit
src/
  lib/
    journey.ts               # Lead stage constants/labels shared by frontend and backend
    followupRules.ts         # Scheduling rules for nurture/re-engage/review/service follow-ups
    whatsapp.ts               # WhatsApp Cloud API sender + message templates
  routes/
    __root.tsx                # App shell: sidebar nav + layout
    index.tsx                 # Dashboard: funnel + brand charts, KPI cards
    leads.tsx                 # Kanban board across all lead stages, new-lead form
    leads.$id.tsx              # Lead detail: journey timeline, bookings, follow-ups
    bookings.tsx / deliveries.tsx / followups.tsx / settings.tsx
    api/
      leads.index.ts           # GET (filterable list) / POST (create + dedupe + schedule follow-ups)
      leads.$id.ts              # GET (detail incl. timeline) / PATCH (advance stage)
      bookings.index.ts, bookings.$id.ts
      deliveries.index.ts
      followups.index.ts        # Pending follow-up queue
      webhooks.meta.ts          # Meta/Facebook Lead Ads webhook (GET verify, POST leadgen capture)
      analytics.ts, settings.ts
```

## Key Concepts

### Lead Journey

Stages, in order: `NEW → CONTACTED → VISIT_BOOKED → SHOWROOM_VISIT → TEST_DRIVE → NEGOTIATION → BOOKING → DELIVERED`,
with `LOST` as a terminal branch at any point. Defined once in `src/lib/journey.ts` and reused everywhere so the
kanban board, timeline, and analytics stay in sync. Every stage transition writes a row to `journey_events`,
which is what powers the per-lead timeline.

### Automated Follow-ups

`src/lib/followupRules.ts` inserts rows into the `followups` table at key moments (new lead, post-visit, post-delivery)
and cancels pending ones once a lead books, delivers, or is lost. The scheduled function
`netlify/functions/process-followups.mts` runs every 15 minutes, picks up anything due, and sends it through the
WhatsApp Cloud API (`src/lib/whatsapp.ts`). Without `WHATSAPP_TOKEN`/`WHATSAPP_PHONE_NUMBER_ID` configured, sends
are logged instead of transmitted (demo mode) so the app is fully usable before integrations are wired up.

### Meta / Facebook Lead Ads Integration

`src/routes/api/webhooks.meta.ts` implements the Graph API webhook contract: a `GET` handler for the subscription
verification handshake, and a `POST` handler that parses `leadgen` change events, creates a lead, logs the raw
payload to `webhook_logs` for auditability, and kicks off the same follow-up sequence as a manually entered lead.
Requires `META_WEBHOOK_VERIFY_TOKEN` (self-chosen), plus `META_APP_SECRET` / `META_PAGE_ACCESS_TOKEN` for
production use fetching full lead details from the Graph API.

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `META_WEBHOOK_VERIFY_TOKEN` | Shared secret Meta echoes back during webhook subscription |
| `META_APP_SECRET`, `META_PAGE_ACCESS_TOKEN` | Meta Business API credentials |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp Cloud API credentials |

Netlify Database connects automatically — no connection string needed.

## Conventions

- Database columns use snake_case; Drizzle variables use camelCase.
- Any schema change requires a new migration: `npx drizzle-kit generate`.
- API routes are TanStack Start server routes (flat dot-notation filenames under `src/routes/api/`), not a
  separate Express server.
- Pages fetch their own data client-side via `fetch()` against the `/api/*` routes rather than route loaders,
  keeping the kanban/timeline interactions simple to reason about.

## Development Commands

```bash
npm run dev      # Start dev server (vite dev --port 3000)
npm run build    # Production build
```
