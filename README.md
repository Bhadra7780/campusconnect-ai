# CampusConnect AI

**Tagline:** *Connect. Learn. Build. Get Hired.*

CampusConnect AI is an AI-powered career and technology platform built for college students, engineering students, and freshers (India first, worldwide next).

## Tech Stack
- **Frontend:** React + Vite + JavaScript + Tailwind CSS + Lucide React Icons + React Router
- **Backend & Database (Planned Stage):** Supabase (PostgreSQL, Auth, Row Level Security, Edge Functions)
- **AI Engine (Planned Stage):** Google Gemini API called securely via Supabase Edge Functions

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

## GitHub Pages Deployment

The `main` branch is deployed automatically to GitHub Pages by `.github/workflows/deploy.yml`.
The workflow can also be started manually from the repository's **Actions** tab. Enable GitHub
Pages with **Settings → Pages → Build and deployment → GitHub Actions** before the first run.

The published frontend runs in Demo Mode unless the live backend is configured. Add public social
links such as `VITE_LINKEDIN_URL` as repository Actions variables under **Settings → Secrets and
variables → Actions → Variables**. To enable the live backend, also add `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY`. Configure the Supabase database,
authentication redirect URLs, and `ai-career-assistant` Edge Function by following
[`CLOUD_SETUP_GUIDE.md`](CLOUD_SETUP_GUIDE.md); set `GEMINI_API_KEY` only as a Supabase server
secret, never as a GitHub variable or frontend build value.

## Security Practices
- Never commit `.env` files or API keys.
- Private keys (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) belong only on server-side Supabase Edge Functions.
- User data isolation is enforced with PostgreSQL Row Level Security (RLS).
