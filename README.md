# Sablefire

Wood-fired Mediterranean restaurant site — Pioneer Square, Seattle. Originally mocked up in Claude Design (see `chats/` and `project/` for the design handoff) and implemented here as a full-stack app.

- **`frontend/`** — React (Vite) site: Home, Menu, Reservations, Gallery, Visit & Contact, plus a JWT-protected staff dashboard at `/admin`.
- **`backend/`** — Node/Express API, PostgreSQL via Prisma.
- **`project/`, `chats/`** — the original Claude Design handoff bundle (prototype HTML + design chat transcript), kept for reference.

## Prerequisites

- Node 18+
- PostgreSQL running locally (or update `DATABASE_URL` to point at any Postgres instance)

## 1. Backend

```bash
cd backend
cp .env.example .env        # then edit values as needed
npm install
npm run prisma:migrate      # creates tables (prompts for a migration name on first run)
npm run seed                # seeds an admin user, menu items, and 3 approved reviews
npm run dev                 # http://localhost:4000
```

Notes on `.env`:
- `DATABASE_URL` must point at a real Postgres database the user can create tables in.
- `JWT_SECRET` — generate with `openssl rand -hex 32`.
- `EMAIL_API_KEY` — leave blank in development; emails are logged to the console instead of sent. Set it (and `EMAIL_PROVIDER`) to send real email via Resend or SendGrid.
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` — staff login created by `npm run seed`. Change the password before deploying.
- Image uploads for menu items aren't wired to a real host yet — `imageUrl` is a plain string field. Integrate Cloudinary or S3 in the admin dashboard's menu form before going live.

## 2. Frontend

```bash
cd frontend
cp .env.example .env        # points VITE_API_URL at the backend
npm install
npm run dev                 # http://localhost:5173
```

Visit `http://localhost:5173` for the public site and `http://localhost:5173/admin` for the staff dashboard (sign in with the seeded admin credentials).

## What's implemented

- **Reservations** — 3-step booking wizard, live slot availability, an 8-reservations-per-slot cap enforced server-side, confirmation email on booking and on status change.
- **Menu** — public menu fetched from the database; full admin CRUD (category, name, price, description, image URL, dietary tags, availability).
- **Contact** — messages saved to the database and emailed to the restaurant inbox, rate-limited per IP.
- **Reviews** — customers submit reviews (pending by default); the home page carousel only shows admin-approved ones; admin can approve/unapprove.
- **Admin dashboard** — JWT-protected `/admin`, tabs for reservations (confirm/cancel), menu (CRUD), reviews (approve), and contact messages (mark read).
- **Customer accounts** — `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me` (JWT, `role: "customer"`). Separate from staff/admin auth (`role: "ADMIN"`/`"STAFF"`); the two token types are rejected on each other's routes. Not yet wired into the frontend UI.

## Deploying

- Point `DATABASE_URL` at a managed Postgres instance and run `npm run prisma:deploy` to apply migrations.
- Set real `JWT_SECRET`, `EMAIL_API_KEY`, `OWNER_NOTIFY_EMAIL` in the backend's environment.
- Set `CORS_ORIGIN` on the backend to the deployed frontend URL, and `VITE_API_URL` on the frontend to the deployed backend URL.
- `frontend/public/robots.txt` and `sitemap.xml` reference `sablefire.com` — update to the real domain.
