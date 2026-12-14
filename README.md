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

## Security Practices
- Never commit `.env` files or API keys.
- Private keys (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) belong only on server-side Supabase Edge Functions.
- User data isolation is enforced with PostgreSQL Row Level Security (RLS).
