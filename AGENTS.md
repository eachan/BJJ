# BJJ Training Companion

A mobile-first web app for Brazilian Jiu-Jitsu practitioners to plan, track, and monitor
their training. Features: profile/auth, per-belt technique checklists with coach validation,
a training-session planner (solo/partner drills), a gym attendance tracker, and AI roll-video
analysis.

**Stack:** Next.js 14 (App Router) + TypeScript + Tailwind CSS, Prisma ORM over SQLite,
JWT session cookies (`jose`), OpenAI SDK for roll analysis. Package manager: `pnpm`.

## Cursor Cloud specific instructions

The startup update script already runs `pnpm install`, creates `.env` from `.env.example`
(if missing), runs `prisma generate` + `prisma db push`, and seeds demo data. After startup
you normally only need to run the dev server.

- **Run the app (dev):** `pnpm dev` → http://localhost:3000 (Next.js dev server, hot reload).
  There is only one service; there is no separate backend (API logic lives in Server Actions
  under `src/app/actions/` and server components query the DB directly via Prisma).
- **Standard commands** (see `package.json` scripts): `pnpm lint`, `pnpm typecheck`,
  `pnpm build`, `pnpm db:seed`, `pnpm db:reset` (wipes + reseeds the SQLite DB).
- **Database:** SQLite file at `prisma/dev.db` (gitignored, so it is recreated on each fresh
  VM by the update script). Not a hosted service — no container needed.
- **Demo accounts** (seeded): coach `coach@bjj.test`, student `student@bjj.test`, both with
  password `password123`. The student is linked to the coach, so the coach dashboard
  (`/coach`) can validate the student's techniques.
- **AI roll analysis:** `src/lib/roll-analysis.ts` samples frames with `ffmpeg` (preinstalled)
  and sends them to OpenAI. It requires `OPENAI_API_KEY`. When that key is absent it falls back
  to deterministic **mock** feedback so the app still runs end-to-end — so identical uploads
  produce identical feedback text in mock mode.
- **Env vars:** `.env` provides `DATABASE_URL`, `AUTH_SECRET` (dev-only value), and optional
  `OPENAI_API_KEY` / `OPENAI_VISION_MODEL`. Real process env vars take precedence over `.env`
  (dotenv does not override), so an injected `OPENAI_API_KEY` secret enables real AI analysis
  even though `.env` ships it empty. Changing `AUTH_SECRET` invalidates existing session cookies.
- **Uploads:** roll videos are written to `public/uploads/` (gitignored); the analyze action
  runs synchronously, so a large clip makes the upload request take a few seconds.
