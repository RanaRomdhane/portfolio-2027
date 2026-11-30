# Rana Romdhane · Portfolio 2027

Bilingual (EN/FR) portfolio of an AI/ML engineer, with a cursor-tracking bunny hero, an AI guide that answers in Rana's cloned voice, a Supabase-backed blog with an admin editor, and Telegram visitor alerts.

## Stack
- Next.js 16 (App Router), TypeScript, Tailwind CSS v4, `motion`, React Three Fiber (one small lazy 3D scene)
- Groq (`openai/gpt-oss-120b`) for the chat, Groq Whisper for voice input, Fish Audio for the cloned voice
- Supabase (Postgres + Storage + magic-link auth, row-level security) for the blog
- Telegram Bot API for visit, contact and engagement notifications

## Run locally
```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run dev
```

## Useful scripts
| Command | What it does |
|---|---|
| `npm run optimize` | Converts/compresses everything in `public/` (keeps names) and prepares cursor images |
| `npm run build:sprite -- video.mp4 --keep-bg` | Turns the hero video into the cursor-tracking sprite sheet |
| `npm run gen:tour` | Pre-renders the guided-tour lines in the cloned voice |
| `npm run typecheck` | Type-checks the project |

## Content
- Text and projects: `src/content/` and `src/i18n/index.ts`
- Images and prompts: see `ASSETS_GUIDE.md`
- Blog: write posts at `/admin` (only the `ADMIN_EMAIL` account can sign in)
- Database setup: run `supabase/migrations/001_posts.sql` in the Supabase SQL editor
