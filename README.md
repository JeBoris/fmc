# Fill My Cup — Community Builder

A warm, production-oriented community platform for events, shared needs, and a prayer/praise board.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Prisma · PostgreSQL · NextAuth.js

## Features (MVP)

- **Homepage attention area** — upcoming event with RSVP, community needs sign-up
- **Prayer Board** — corkboard-style cards with pushpins, reactions, praise tab for answered prayers
- **Full authentication** — register / login with credentials, role support (MEMBER / LEADER / ADMIN)
- **Database-backed** — users, events, RSVPs, needs, prayer requests, reactions

## Quick Start

### 1. Prerequisites

- Node.js 18+
- PostgreSQL database (local or hosted, e.g. Neon, Supabase, Railway)

### 2. Install

```bash
cd fill-my-cup
npm install
```

### 3. Environment

```bash
cp .env.example .env
```

Edit `.env`:

```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/fillmycup?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="paste-a-long-random-string-here"
```

Generate a secret:

```bash
openssl rand -base64 32
```

### 4. Database

```bash
npx prisma db push
# optional: npx prisma studio
```

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
  app/
    (auth)/login, register
    prayer-board/
    api/auth, prayers, rsvp, needs
    page.tsx          ← homepage
  components/         ← EventAttention, NeedsList, PrayerBoard, Navbar…
  lib/                ← prisma, auth, utils
prisma/schema.prisma
```

## Leader capabilities

- Publish events (via Prisma Studio or future admin UI)
- Approve needs
- Mark prayer requests as answered (moves them to the Praise tab)

## Next steps after MVP

- Leader dashboard for creating events & needs
- Chat channels that can be pinned to the homepage
- Email notifications for new prayer requests / event reminders
- Image uploads for event banners

## Scripts

| Command            | Description                  |
|--------------------|------------------------------|
| `npm run dev`      | Development server           |
| `npm run build`    | Production build             |
| `npm run db:push`  | Push schema to PostgreSQL    |
| `npm run db:studio`| Open Prisma Studio           |

---

Built with care for community.
