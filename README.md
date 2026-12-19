# ORBIT — Your Universe. Your Momentum.

**Live Demo:** https://orbit-command-centre-six.vercel.app

A futuristic, space-inspired personal productivity command centre built with **React**, **TanStack Start**, **Vite**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Three.js**, **Recharts**, and **Supabase**.

## Features
- **Interactive Universe** — Glowing Three.js particle-cloud core with orbiting project planets, trails, radial progress rings, zoom/speed controls, and live detail panel.
- **Missions** — Priority-based task management with views (`All`, `Today's`, `Upcoming`, `Completed`), search, filtering, and project links.
- **Idea Nebula** — Glowing floating constellation map with category colors, tags, Grid/List toggles, and one-click conversion into orbiting projects.
- **Focus Chamber** — Fullscreen-capable Pomodoro timer with custom durations, ambient particles, completion chime, and cloud-synced history.
- **Analytics** — Live Recharts visualizations (Weekly Activity, 14-day Productivity Trend, Project Completion) and a 12-week activity heatmap.
- **Command Palette (`Ctrl+K` / `Cmd+K`)** — Keyboard navigation and quick actions across all modules.
- **Authentication & Security** — Supabase Auth with **Continue with Google**, email/password sign-in/up, password reset, protected routes, and strict Row Level Security (RLS) isolating every user's data.

## Environment Variables
Copy `.env.example` to `.env` and configure:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`)
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

> Never commit `.env`, `SUPABASE_SERVICE_ROLE_KEY`, or OAuth client secrets.

## Google OAuth Setup
1. In **Google Cloud Console → Credentials**, create an OAuth 2.0 Web Client with redirect URI:
   `https://<your-supabase-ref>.supabase.co/auth/v1/callback`
2. In **Supabase Dashboard → Authentication → Providers → Google**, enable Google and paste your Client ID & Client Secret.
3. In **Supabase Dashboard → Authentication → URL Configuration**, set your production Site URL and add Redirect URLs (`http://localhost:5173/**`, `https://<your-vercel-domain>/**`).

## Local Development
```bash
npm install
npm run dev
```

## Deployment
Deployed on **Vercel** via `nitro: { preset: "vercel" }` in `vite.config.ts`:
- Production: https://orbit-command-centre-six.vercel.app
