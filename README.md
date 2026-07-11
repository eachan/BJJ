# BJJ Training Companion

A mobile-first web app for Brazilian Jiu-Jitsu practitioners to **plan, track, and monitor**
their training.

## Features

- **Profile & auth** — email/password accounts with belt/stripe tracking; practitioner or coach roles.
- **Technique checklists** — per-belt technique lists with progress status (not started / practicing / mastered) and **coach validation** or assigned extra practice.
- **Training planner** — generates recommended solo or partner sessions with drills tailored to your belt and chosen focus.
- **Attendance tracker** — log mat time at your gym and see monthly/total stats.
- **Roll analysis** — upload a roll video and get AI feedback (OpenAI vision); falls back to mock feedback without an API key.

## Tech stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Prisma + SQLite · JWT sessions (`jose`) · OpenAI SDK · pnpm.

## Getting started

```bash
pnpm install          # install dependencies
cp .env.example .env  # create local env (dev defaults)
pnpm setup            # prisma generate + db push + seed demo data
pnpm dev              # start dev server at http://localhost:3000
```

Seeded demo accounts (password `password123`): `student@bjj.test`, `coach@bjj.test`.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the dev server (hot reload) |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript check |
| `pnpm db:seed` | Seed techniques, drills, demo accounts |
| `pnpm db:reset` | Reset and reseed the SQLite database |

## Environment variables

See `.env.example`. `OPENAI_API_KEY` enables real AI roll analysis; without it the analyzer
returns deterministic mock feedback so the app remains fully usable.
