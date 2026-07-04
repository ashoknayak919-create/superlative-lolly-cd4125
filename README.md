# AutoTrack — Automotive Lead-to-Delivery CRM

AutoTrack is a CRM and customer journey tracker built for automotive retail dealerships (passenger and
commercial vehicles). It automatically captures leads from Facebook / Meta Business Lead Ads, tracks every
customer from first contact through showroom visit, test drive, negotiation, booking, and delivery, and runs
automated WhatsApp follow-ups at each stage of the journey.

## Features

- **Auto lead capture** — a Meta/Facebook webhook ingests Lead Ads submissions directly into the CRM, with
  duplicate detection on phone number.
- **Journey tracker** — a kanban board across all funnel stages, plus a per-lead timeline showing every stage
  transition from first contact to delivery.
- **Bookings & deliveries** — record vehicle bookings (amount, advance, finance status) and mark them delivered,
  which automatically updates the lead's stage and journey timeline.
- **Automated follow-ups** — a scheduled background job sends WhatsApp messages for no-contact alerts,
  post-visit check-ins, cold-lead re-engagement, review requests, and service reminders, without any manual work.
- **Analytics dashboard** — funnel breakdown by stage, leads by brand/source, and top-line conversion metrics.

## Tech Stack

- [TanStack Start](https://tanstack.com/start) (React 19, TanStack Router) for pages and API routes
- Tailwind CSS 4 for styling, Chart.js for analytics charts
- [Netlify Database](https://docs.netlify.com/database) (managed Postgres) with Drizzle ORM for persistence
- Netlify Functions (scheduled) for the follow-up dispatcher
- WhatsApp Cloud API (Meta Business) for outbound messaging

## Running locally

```bash
npm install
npm run dev
```

The dev server starts on `http://localhost:3000`. The database provisions automatically on first connection —
no manual setup required.

## Configuring integrations

Set these environment variables (locally in `.env`, or in the Netlify site's environment variables) to connect
real Meta and WhatsApp accounts. Without them, the app runs fully in demo mode: leads, bookings, and deliveries
all work, and follow-up messages are logged to the console instead of sent.

| Variable | Where to get it |
|----------|------------------|
| `META_WEBHOOK_VERIFY_TOKEN` | Any string you choose — enter the same value in the Meta webhook subscription form |
| `META_APP_SECRET`, `META_PAGE_ACCESS_TOKEN` | Meta for Developers → your app → Settings |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Meta Business → WhatsApp → API Setup |

Point the Meta Lead Ads webhook at `/api/webhooks/meta` on your deployed site, subscribed to the `leadgen` field.

## Project structure

See [AGENTS.md](./AGENTS.md) for a full breakdown of the codebase, database schema, and follow-up automation rules.
