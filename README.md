# KPOS Next

This folder now contains a Next.js rewrite of the legacy Python `kpos/` app, while leaving the original implementation untouched in [`kpos/`](./kpos).

## Stack

- Next.js `15.5.2`
- Tailwind CSS `4.1.12`
- shadcn/ui-style component structure (`components.json` + `src/components/ui`)
- Auth.js / NextAuth `5.0.0-beta.29`
- Prisma + PostgreSQL
- Docker for local testing
- Dokploy-friendly container startup
- Direct local fiscal printer communication from the app container

## Architecture

- The main web app runs in Next.js and stores all business data in PostgreSQL.
- Auth.js handles credential login and session management.
- Roles and permissions are seeded from environment-driven bootstrap data.
- The fiscal printer server is called directly from the app container on the same host.
- XML printer requests go straight to the configured local printer base URL.

## Environment

Copy `.env.example` to `.env` and fill in:

- `DATABASE_URL`
- `AUTH_SECRET`
- `DEFAULT_ADMIN_USERNAME`
- `DEFAULT_ADMIN_EMAIL`
- `DEFAULT_ADMIN_PASSWORD`
- `APP_PORT`
- `LOCAL_PRINTER_BASE_URL`
- `LOCAL_PRINTER_TIMEOUT_MS`

## Local Docker

```bash
docker compose up --build
```

The app container starts by:

1. checking whether the PostgreSQL database exists and creating it if needed
2. generating the Prisma client
3. checking for the required application tables and creating them with `prisma db push` if any are missing
4. seeding roles, permissions, and categories
5. ensuring the configured default admin account exists and has the `Super Admin` role
6. starting Next.js on `APP_PORT`

The app talks to the local printer server directly using the same XML POST pattern used by the legacy Python app, for example:

- `POST http://local-printer-server:8088/StampatiFiskalniRacun`
- `POST http://local-printer-server:8088/StampatiDnevniIzvjestaj`

## Current coverage

Implemented:

- login and RBAC seed flow
- dashboard overview
- inventory and categories
- touch POS checkout
- invoice storage and fiscal print action
- cash register sessions and cash movement
- scheduler task storage
- printer/report actions
- user creation and role assignment
- Docker deployment scaffolding for local direct printer access

Not yet implemented:

- automatic background scheduler worker
- full invoice reclaim flow
- legacy database backup/import screens
- item sync/read flows from printer PLU storage
