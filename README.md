# Nirmaan Sahayak

Final year project.

<!-- TODO: describe the problem it solves and who it is for -->

| Folder | Stack |
| --- | --- |
| `backend/` | NestJS API, Drizzle ORM, PostgreSQL |
| `frontend/` | React, Vite, TanStack Router and Query |

## Setup

Needs Node.js 24, PostgreSQL and `make`.

1. Run `make setup`. It installs dependencies and creates `backend/.env`.
2. Set `DATABASE_URL` in `backend/.env`. The API won't start without it.
   Migrations use `DATABASE_URL_DIRECT`.
   Set `JWT_SECRET` to the output of `openssl rand -base64 32`.
3. Run `make api` and `make web` in separate terminals.

The API runs at http://localhost:3000/api. The Vite dev server forwards `/api` to it.

## Checks

CI runs these for every pull request and every push to `main`:

- Backend: `npm run build`, `npm run lint`, `npm test`, `npm run test:e2e`
- Frontend: `npm run build`, `npm run lint`

## Database migrations

Define tables in `backend/src/db/schema.ts`, then run from `backend/`:

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

Commit the generated `backend/drizzle/` folder.

## Deployment

The backend is configured for Vercel in `backend/vercel.json` (Singapore region).
Set `DATABASE_URL` and `JWT_SECRET` in the backend's Vercel environment variables before deploying.
