# CampusConnect AI — Supabase & GitHub Pages Setup Guide

The app is published on GitHub Pages. Follow these steps to connect **Supabase** for live accounts and shared data, then **Gemini AI** for live AI responses.

> **Security Rule:** Never paste API keys or secrets into chat messages, and never commit `.env` to GitHub (`.gitignore` already excludes `.env`).

---

## Step 1: Create a Supabase Project

1. Create/sign in to your account at **https://supabase.com**, then select **New project**.
2. Choose an organization, enter `CampusConnect AI` as the project name, create and securely save a strong database password, and select a nearby region (Mumbai if available). Wait until the project is ready.
3. Go to **Project Settings -> API** and find:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public key** (safe public browser key)
4. For local development, create a `.env` file in the repository root using PowerShell. The key input stays hidden. Use the anon/public key, never the service-role key:

```powershell
$u = Read-Host "Enter VITE_SUPABASE_URL"
$k = Read-Host -AsSecureString "Enter VITE_SUPABASE_ANON_KEY (hidden)"
$plainK = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto([System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($k))
@"
VITE_SUPABASE_URL=$u
VITE_SUPABASE_ANON_KEY=$plainK
"@ | Set-Content -Path ".env" -Encoding UTF8
```

For the published site, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as repository **Actions variables** under **GitHub -> Settings -> Secrets and variables -> Actions -> Variables**. The anon key is designed for browser use; never add a service-role key here.

---

## Step 2: Run the Database Tables & Row Level Security (SQL)

1. Open your Supabase Dashboard -> **SQL Editor** -> **New Query**.
2. Copy the entire contents of `supabase/migrations/ALL_IN_ONE_SETUP.sql`.
3. Paste and click **Run**.

*(This creates the application tables, including `contact_messages`, with Row Level Security enabled. The script is designed to be re-runnable; run this all-in-one script once, not the individual migrations as well.)*

In Supabase **Authentication -> URL Configuration**, set the Site URL to `https://bhadra7780.github.io/campusconnect-ai/` and add `https://bhadra7780.github.io/campusconnect-ai/**` to the redirect allow list. This lets verification and password-reset links return to app routes on the published site.

---

## Step 3: Add Your Free Gemini API Key & Deploy the Edge Function

1. Get a free Gemini API key from Google AI Studio: **https://aistudio.google.com**.
2. Link your Supabase project (replace `YOUR_PROJECT_REF` from your Supabase URL):

```powershell
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
```

3. Save your `GEMINI_API_KEY` securely on Supabase's server (typing hidden):

```powershell
$g = Read-Host -AsSecureString "Enter GEMINI_API_KEY (hidden)"
$plainG = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto([System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($g))
npx supabase secrets set "GEMINI_API_KEY=$plainG"
```

4. Deploy the AI Edge Function:

```powershell
npx supabase functions deploy ai-career-assistant
```

5. For local development, restart `npm run dev`. After the GitHub Actions variables are set, push to `main` or manually run **Actions -> Deploy to GitHub Pages** to rebuild the published app with live Supabase.

---

## Step 4: Publish and Verify on GitHub Pages

1. In the repository, open **Settings -> Pages** and make sure **Build and deployment -> Source** is set to **GitHub Actions**.
2. The workflow at `.github/workflows/deploy.yml` deploys automatically when changes are pushed to `main`. You can also start it from **Actions -> Deploy to GitHub Pages -> Run workflow**.
3. Confirm the latest run succeeds, then visit **https://bhadra7780.github.io/campusconnect-ai/**.
4. Add optional public social links such as `VITE_LINKEDIN_URL`, `VITE_GITHUB_URL`, and `VITE_X_URL` in the same Actions variables page if they are not already set.

If Supabase is not configured, the site intentionally stays in Demo Mode: listings are samples, and account data is stored only in the current browser.
