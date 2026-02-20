# LMS Micro-Courses

Micro-Course Learning Management System for the creator economy. Short courses (5–60 min), course creation, payments, progress tracking, certificates, quizzes, and creator analytics.

## Stack

- **Backend**: Node.js, Express, TypeScript, Knex, SQLite (dev) / PostgreSQL (prod)
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, TanStack Query, Zustand
- **Auth**: JWT
- **Payments**: Stripe (checkout, webhooks)

## Setup

1. Copy `.env.example` to `.env` and set `JWT_SECRET` (min 16 chars). Optionally set Stripe keys for payments.
2. From repo root:
   - `npm install`
   - `npm run db:migrate`
   - `npm run db:seed` (creates admin: admin@lms.local / admin123)
3. Install client: `cd client && npm install`

## Run

- **API only**: `npm run dev:server` (port 3001)
- **Client only**: `npm run dev:client` (port 5173, proxies /api to 3001)
- **Both**: `npm run dev`

## API

See [docs/API.md](docs/API.md) for endpoint list.

## DB

- Migrations: `npm run db:migrate`
- Rollback: `npm run db:migrate:rollback`
- Seed: `npm run db:seed`

Production: set `DATABASE_URL` and use PostgreSQL; same migrations apply.
