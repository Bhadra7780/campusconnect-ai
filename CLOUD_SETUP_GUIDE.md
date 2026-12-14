# CampusConnect AI — Cloud Setup & Launch Guide (₹0 Free Tier)

Your entire application codebase is ready. Follow these 4 steps once to connect live **Supabase**, **Gemini AI**, **GitHub**, and **Cloudflare Pages**.

> **Security Rule:** Never paste API keys or secrets into chat messages, and never commit `.env` to GitHub (`.gitignore` already excludes `.env`).

---

## Step 1: Create Your Free Supabase Project & `.env`

1. Create/sign in to your account at **https://supabase.com**, then select **New project**.
2. Choose an organization, enter `CampusConnect AI` as the project name, create and securely save a strong database password, and select a nearby region (Mumbai if available). Wait until the project is ready.
3. Go to **Project Settings -> API** and find:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public key** (safe public browser key)
4. Run these commands in PowerShell inside `c:\Users\Bhadra\Desktop\CAMPUSCONNECT-AI` (the key input stays hidden). Use the anon/public key, never the service-role key:

```powershell
$u = Read-Host "Enter VITE_SUPABASE_URL"
$k = Read-Host -AsSecureString "Enter VITE_SUPABASE_ANON_KEY (hidden)"
$plainK = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto([System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($k))
@"
VITE_SUPABASE_URL=$u
VITE_SUPABASE_ANON_KEY=$plainK
"@ | Set-Content -Path ".env" -Encoding UTF8
```

---

## Step 2: Run the Database Tables & Row Level Security (SQL)

1. Open your Supabase Dashboard -> **SQL Editor** -> **New Query**.
2. Copy the entire contents of `supabase/migrations/ALL_IN_ONE_SETUP.sql`.
3. Paste and click **Run**.

*(This creates the application tables, including `contact_messages`, with Row Level Security enabled. The script is designed to be re-runnable; run this all-in-one script once, not the individual migrations as well.)*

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

5. Restart `npm run dev` — CampusConnect AI will automatically switch from **Demo Mode** to **Live Supabase + Gemini AI**!

---

## Step 4: Install Git, Push to GitHub & Deploy Free on Cloudflare Pages

1. Install Git for Windows (free):
   ```powershell
   winget install --id Git.Git -e --source winget
   ```
   *(Close and reopen your terminal afterward so `git` works.)*
2. Create a free repository on **https://github.com** and push your code:
   ```powershell
   git init
   git add .
   git commit -m "Initial CampusConnect AI MVP"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/campusconnect-ai.git
   git push -u origin main
   ```
3. Deploy free for commercial use on **https://pages.cloudflare.com**:
   - Connect your GitHub repo.
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Add Environment Variables in Cloudflare Pages settings: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   Optional public social URLs: `VITE_LINKEDIN_URL`, `VITE_GITHUB_URL`, and `VITE_X_URL`.
