# Milestone API

Backend for **Milestone**, Advance Iowa's engagement tracker. Staff log engagements (speaking, organizational, business assistance); the data replaces the fiscal-year spreadsheets and feeds the annual reports.

NestJS · Prisma/PostgreSQL (records) · MongoDB (audit + error logs) · Cloudinary (attachments) · Resend (email).
The web app lives in the separate `Engagement-UI` project.

## Setup

Requires Node >= 22.12 and Docker.

```bash
npm install
cp .env.example .env        # then fill in JWT_SECRET, RESEND_API_KEY, Cloudinary keys
docker compose up -d        # Postgres + MongoDB
npx prisma migrate deploy   # apply migrations
npx tsx prisma/seed.ts      # programs + first admin from the ADMIN_* variables
npm run start:dev           # http://localhost:3333
```

Frontend: in `Engagement-UI`, create `.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:3333`, then `npm run dev`.

## Roles

| | Admin | Staff |
|---|---|---|
| Engagements, organizations, contacts, faculty, programs, categories, industries, counseling | yes | yes |
| Reports (Excel / PDF) and dashboard | yes | yes |
| Edit **own** name, change **own** password (`PATCH /users/me`, `PUT /auth/change-password`) | yes | yes |
| Add / edit / deactivate / restore **other** users | yes | no |
| Audit log, error log | yes | no |

Admins cannot deactivate themselves or change their own role.

## Uniqueness

- **Users:** email is unique, ignoring case; deactivated users keep their email reserved (restore them instead of re-adding).
- **Contacts:** email is unique across all contacts, and first + last name is unique within an organization (both ignore case; deactivated contacts count). Violations return `409` with a message naming the existing contact.
- If duplicates already exist, `npm run contacts:merge` prints a merge plan (dry run); `npm run contacts:merge -- --apply` re-points their engagements to one contact and soft-deletes the copies.

## Reports

`GET /reports/:id?year=2026` returns the data; `GET /reports/:id/download?year=2026&format=xlsx|pdf` returns the file. `id` is `clients`, `service` or `involvement`; `GET /reports/summary` feeds the dashboard.

- Fiscal year N is Jul 1 of N-1 through Jun 30 of N.
- Only completed, non-deleted engagements count.
- A **client** is the organization when an engagement has one; otherwise each engagement is its own client. Clients are counted once per program.
- County/state come from the engagement venue, falling back to the organization's address. Clients that can't be matched to an Iowa county / US state are listed in the report notes so totals can be reconciled.

## Production notes

- Set `NODE_ENV=production`, `FRONTEND_URL`, and `RESET_PASSWORD_URL`. CORS then allows only `FRONTEND_URL` / `ALLOWED_ORIGINS`; in development any origin is allowed (phone / LAN testing).
- The session cookie is `SameSite=Lax`. Serve the frontend and API from the same site (e.g. `app.example.org` and `api.example.org`); a fully separate domain would need `SameSite=None; Secure`.
- Login, forgot/reset password and first-password endpoints are limited to 10 requests/minute per IP; everything else 500/minute. The app trusts one proxy hop in production so the limit sees real client IPs.

## Scripts

`npm run start:dev` · `npm run build` · `npm test` · `npm run lint`
