# Rana Romdhane · Portfolio 2027

Bilingual (EN/FR) portfolio of an AI/ML engineer, with a cursor-tracking bunny hero, an AI guide that answers in Rana's cloned voice, a Supabase-backed blog with an admin editor, and Telegram visitor alerts.

**Live site:** https://ranaromdhane.github.io/portfolio-2027/

## Stack
- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, `motion`, React Three Fiber (one small lazy 3D scene). Exported as a fully static site (`output: "export"`) and served by GitHub Pages under `/portfolio-2027`.
- **Backend:** Supabase (Postgres + Storage + Auth + Edge Functions, row-level security) for the blog and serverless API.
- **AI:** Groq (`openai/gpt-oss-120b`, fallback `openai/gpt-oss-20b`) for the chat, Groq Whisper for voice input, Fish Audio for the cloned voice.
- **Alerts:** Telegram Bot API for visit, contact and engagement notifications.

## How it fits together
| Feature | Static site | Supabase Edge Function |
|---|---|---|
| Guided tour, hero, projects, CV | Rendered at build time | — |
| AI chat (Bun) | `Guide.tsx` streams text | `chat` (Groq) |
| Microphone | records audio in the browser | `stt` (Groq Whisper) |
| Bun's voice | plays mp3 | `tts` (Fish Audio, cloned voice; browser speech fallback) |
| Contact form | posts message | `contact` → Telegram (falls back to `mailto:` without Supabase) |
| Visit + engagement alerts | fires and forgets | `visit`, `ping` → Telegram |
| Blog + admin (`/admin/`) | posts prerendered at build time from Supabase; editor uses Supabase Auth/Storage directly | `revalidate` verifies the admin JWT and triggers a GitHub Actions rebuild (`repository_dispatch: blog-updated`) |

Every URL helper lives in `src/lib/paths.ts` (`withBase`, `siteUrl`, `apiUrl`, `apiHeaders`). `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_SITE_URL` are baked into the static export, so canonical URLs, sitemap, robots and assets all include the deployment sub-path.

Without Supabase variables (e.g. a fork or local checkout with no keys), the site runs in a **degraded static mode**: the guide only gives the tour, speech falls back to the browser voice, audio is hidden, contact opens the mail app, and the blog is empty. Nothing crashes.

## Run locally
```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run dev                  # http://localhost:3000
```
For local dev keep `NEXT_PUBLIC_BASE_PATH` empty, set `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, and put the public Supabase URL + publishable/anon key (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in `.env.local`. Never commit `.env.local`.

## Useful scripts
| Command | What it does |
|---|---|
| `npm run dev` | Dev server (also bakes `public/` asset manifest first) |
| `npm run build` | Static export into `out/` (needs `NEXT_PUBLIC_BASE_PATH=/portfolio-2027` for GitHub Pages) |
| `npm run typecheck` | Type-checks the project |
| `npm run optimize` | Converts/compresses everything in `public/` (keeps names) and prepares cursor images |
| `npm run build:sprite -- video.mp4 --keep-bg` | Turns the hero video into the cursor-tracking sprite sheet |
| `npm run gen:tour` | Pre-renders the guided-tour lines in the cloned voice (`FISH_*` keys from `.env.local`; writes `public/audio/tour/{en,fr}/*.mp3`) |

## Deploy (GitHub Pages)
`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`, on manual dispatch, and on `repository_dispatch` (`blog-updated`).

One-time repository setup:
1. **Settings → Pages → Build and deployment → Source:** `GitHub Actions` (already enabled for this repo).
2. **Settings → Secrets and variables → Actions → Variables:** add the public browser config:
   - `NEXT_PUBLIC_SUPABASE_URL` — `https://<project-ref>.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the project's publishable/anon key (public by design; RLS protects data)
   - `ADMIN_EMAIL` — the only email allowed to sign in to `/admin/`
3. The workflow derives `NEXT_PUBLIC_BASE_PATH=/<repo>` and `NEXT_PUBLIC_SITE_URL=https://ranaromdhane.github.io/<repo>` itself.

Pages for a project repo are served from `https://<user>.github.io/<repo>/`; `public/index.html` redirects the bare folder to `/en/` or `/fr/` (cookie → localStorage → browser language), `public/.nojekyll` keeps static files intact, and `src/app/global-not-found.tsx` provides `404.html`.

## Supabase backend
Project: `rana-portfolio` (ref `lujiolfhdqvdwnkacvib`), region `eu-west-1`.

### Database + storage (once)
Run `supabase/migrations/001_posts.sql` in the Supabase SQL editor. It creates `posts`, `app_admins`, `is_admin()`, the row-level security policies (public can read published posts only; admins can write) and the public `blog` storage bucket. Then register the admin account:
```sql
insert into public.app_admins (email) values ('<ADMIN_EMAIL>') on conflict do nothing;
```
Create that user in **Authentication → Users** and enable the Email provider (password sign-in is used first in `/admin`; magic link stays as fallback).

### Edge Functions
Functions live in `supabase/functions/`:
`chat`, `stt`, `tts`, `contact`, `ping`, `visit`, `revalidate` (shared helpers in `_shared/`). They are public HTTP endpoints (`verify_jwt = false` in `supabase/config.toml`); rate limits, input validation, honeypot and the admin JWT check in `revalidate` are enforced inside the functions.

Set the server-side secrets (kept ONLY in Supabase — never in GitHub Actions or committed files):
```bash
npx supabase secrets set --env-file .env --remote=lujiolfhdqvdwnkacvib
```
Required secret names:
| Secret | Used by | Notes |
|---|---|---|
| `GROQ_API_KEY` | `chat`, `stt` | Groq API key |
| `GROQ_MODEL` | `chat` | Optional, default `openai/gpt-oss-120b` |
| `FISH_API_KEY`, `FISH_VOICE_ID`, `FISH_MODEL` | `tts` | Cloned voice; without them the site uses the browser voice |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | `contact`, `ping`, `visit` | Visitor/contact alerts |
| `ADMIN_EMAIL` | `revalidate` | Must match the admin's Supabase Auth email |
| `GITHUB_DISPATCH_TOKEN` | `revalidate` | Fine-grained PAT (or classic token) with **Contents: read & write** on this repository, used only to send `repository_dispatch: blog-updated` |
| `GITHUB_REPO` | `revalidate` | Optional, default `RanaRomdhane/portfolio-2027` |

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, etc. are injected automatically by Supabase into every Edge Function.

Deploy (all functions, or pass one name):
```bash
npx supabase functions deploy --remote=lujiolfhdqvdwnkacvib --use-api --no-verify-jwt
```
(`--use-api` bundles server-side, no local Docker needed; `--no-verify-jwt` matches `verify_jwt = false` in `supabase/config.toml`.)

### Blog publishing flow
1. Sign in at `/admin/` with the `ADMIN_EMAIL` account.
2. Write/publish a post (stored in `posts`, cover images in the public `blog` bucket).
3. Saving calls the `revalidate` Edge Function with the admin's Supabase session token; it verifies the user, then fires `repository_dispatch` (`blog-updated`).
4. GitHub Actions rebuilds the static export, including the published post at `/en/blog/<slug>/` and `/fr/blog/<slug>/`, plus sitemap entries.
5. Until the rebuild finishes (about a minute), the live site still shows the previous build. A post without a rebuild appears after the next push or manual workflow run.

Posts are prerendered at build time (`generateStaticParams` in `src/app/[locale]/blog/[slug]/page.tsx`). With no Supabase config, the blog section renders its empty state and no article pages are generated.

## Content
- Text and projects: `src/content/` and `src/i18n/index.ts`
- Images and prompts: see `ASSETS_GUIDE.md`
- Assistant knowledge: `supabase/functions/_shared/knowledge.ts`, with copies of `src/content/profile.ts` and `src/content/projects.ts` under `supabase/functions/_shared/content/` (Edge Functions cannot import `src/` or `server-only`). Keep those copies in sync when you edit assistant-visible facts in `src/content/`.
- Blog drafts: `content/blog-drafts/`
- Static redirect entry: `public/index.html`; 404 page: `src/app/global-not-found.tsx`
