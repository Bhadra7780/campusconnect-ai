# CampusConnect AI

CampusConnect AI is a career-readiness platform for college students and freshers, with tools to explore career paths, prepare applications, and practice interviews.

**Live demo:** [bhadra7780.github.io/campusconnect-ai](https://bhadra7780.github.io/campusconnect-ai/)

## Features

- Explore role-based career roadmaps, learning stages, skills, and project milestones.
- Build a fresher-friendly resume and review it with rule-based feedback.
- Search and filter sample internship and entry-level listings; save opportunities and track applications.
- Practice role-specific interview questions with structured feedback.
- Install the progressive web app on supported phones and desktop browsers.
- Move through registration fields with Enter and keep track of your progress.

> **Current status:** The public site runs in Demo Mode until Supabase is configured. Opportunity listings are clearly marked samples; demo accounts and saved data stay in the current browser. Live authentication, shared database features, Gemini-powered responses, and verified listings require backend setup. Community and project collaboration are planned, not available yet.

## Tech Stack

- **Frontend:** React 19, JavaScript, Vite, Tailwind CSS 4, React Router, and Lucide icons.
- **Backend and database:** Supabase Auth and PostgreSQL with Row Level Security; configure using the [cloud setup guide](CLOUD_SETUP_GUIDE.md).
- **AI integration:** Google Gemini through a Supabase Edge Function. Demo Mode uses local rule-based/sample responses until configured.
- **Hosting and deployment:** GitHub Pages, deployed from `main` by GitHub Actions.

## How to Run

Requires Node.js 20 or later and npm.

```bash
git clone https://github.com/Bhadra7780/campusconnect-ai.git
cd campusconnect-ai
npm install
npm run dev
```

Open the local URL printed by Vite. To run the tests and create a production build:

```bash
npm test
npm run build
```

## Screenshots

Try the [live demo](https://bhadra7780.github.io/campusconnect-ai/). Screenshots will be added here when real application screenshots are available.
