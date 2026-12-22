// Clearly labelled sample preview data used when Supabase / Gemini API
// environment variables are not yet configured.

export const SAMPLE_OPPORTUNITIES = [
  {
    id: 'sample-opp-1',
    title: 'Frontend Engineering Intern (React)',
    organization: 'Sample SaaS Startup',
    location: 'Bengaluru, India',
    mode: 'Remote',
    type: 'Internship',
    roleCategory: 'Software Engineering',
    compensation: 'Sample Stipend Preview',
    skills: ['React', 'JavaScript', 'Tailwind CSS', 'Git'],
    deadline: 'Sample Preview',
    summary:
      'Build responsive web dashboards, reusable UI components, and connect REST APIs alongside senior product engineers.',
    responsibilities: [
      'Create accessible, mobile-first React components using Tailwind CSS.',
      'Integrate backend REST endpoints with clean loading and error states.',
      'Participate in weekly code reviews and Git pull request workflows.',
    ],
    eligibility: '2nd/3rd/4th year engineering or BCA/MCA students with React basics.',
    applyUrl: '#sample-preview-only',
    isSample: true,
  },
  {
    id: 'sample-opp-2',
    title: 'Graduate Software Engineer (Fresher)',
    organization: 'Sample Cloud Platform',
    location: 'Hyderabad, India',
    mode: 'Hybrid',
    type: 'Full-Time',
    roleCategory: 'Software Engineering',
    compensation: 'Sample Entry Role',
    skills: ['JavaScript', 'SQL', 'APIs', 'Problem Solving'],
    deadline: 'Sample Preview',
    summary:
      'Entry-level engineering role for final-year students and 2025/2026 freshers focused on backend services and database reliability.',
    responsibilities: [
      'Design and test REST APIs and PostgreSQL database queries.',
      'Collaborate with frontend teams to ship reliable student-facing features.',
      'Write clean unit tests and document service architecture.',
    ],
    eligibility: 'Final-year B.Tech/B.E./MCA students or 0–1 year experience freshers.',
    applyUrl: '#sample-preview-only',
    isSample: true,
  },
  {
    id: 'sample-opp-3',
    title: 'Data & AI Analyst Intern',
    organization: 'Sample FinTech Team',
    location: 'Mumbai, India',
    mode: 'Remote',
    type: 'Internship',
    roleCategory: 'Data & AI',
    compensation: 'Sample Stipend Preview',
    skills: ['Python', 'SQL', 'Excel', 'Data Visualization'],
    deadline: 'Sample Preview',
    summary:
      'Analyze product funnels, clean datasets, and turn raw user metrics into clear weekly insights for product teams.',
    responsibilities: [
      'Write SQL queries to track user activation and retention metrics.',
      'Clean and explore datasets using Python (Pandas) and spreadsheets.',
      'Present weekly summary dashboards to product leads.',
    ],
    eligibility: 'College students or freshers comfortable with SQL and basic Python.',
    applyUrl: '#sample-preview-only',
    isSample: true,
  },
  {
    id: 'sample-opp-4',
    title: 'Product Engineering Intern',
    organization: 'Sample EdTech Studio',
    location: 'Pune, India',
    mode: 'On-site',
    type: 'Internship',
    roleCategory: 'Product & UI',
    compensation: 'Sample Stipend Preview',
    skills: ['HTML/CSS', 'React', 'UI/UX Basics', 'Testing'],
    deadline: 'Sample Preview',
    summary:
      'Work with designers and mentors to ship accessible student workflows and test new learning tools.',
    responsibilities: [
      'Translate Figma wireframes into clean responsive web pages.',
      'Conduct quick usability tests with fellow students.',
      'Fix layout bugs across mobile and desktop viewports.',
    ],
    eligibility: 'Any undergraduate student with frontend & UI portfolio projects.',
    applyUrl: '#sample-preview-only',
    isSample: true,
  },
  {
    id: 'sample-opp-5',
    title: 'Junior Backend Developer (Node / Supabase)',
    organization: 'Sample Developer Tools Co.',
    location: 'Chennai, India',
    mode: 'Remote',
    type: 'Full-Time',
    roleCategory: 'Software Engineering',
    compensation: 'Sample Entry Role',
    skills: ['Node.js', 'PostgreSQL', 'REST APIs', 'Authentication'],
    deadline: 'Sample Preview',
    summary:
      'Build secure API endpoints, manage database migrations, and maintain authentication flows for web applications.',
    responsibilities: [
      'Implement secure JWT/session authentication and role checks.',
      'Write PostgreSQL schemas, indexes, and Row Level Security rules.',
      'Monitor API error logs and improve response latency.',
    ],
    eligibility: 'Freshers (0–1 yr) with deployed backend projects on GitHub.',
    applyUrl: '#sample-preview-only',
    isSample: true,
  },
  {
    id: 'sample-opp-6',
    title: 'UI/UX & Frontend Design Intern',
    organization: 'Sample HealthTech Startup',
    location: 'Delhi NCR, India',
    mode: 'Hybrid',
    type: 'Internship',
    roleCategory: 'Product & UI',
    compensation: 'Sample Stipend Preview',
    skills: ['Figma', 'Tailwind CSS', 'Design Systems', 'Accessibility'],
    deadline: 'Sample Preview',
    summary:
      'Design clean SaaS interfaces, reusable component specs, and responsive student-friendly mobile layouts.',
    responsibilities: [
      'Create wireframes and high-fidelity components in Figma.',
      'Collaborate with React developers to match spacing and typography.',
      'Ensure color contrast and keyboard accessibility compliance.',
    ],
    eligibility: 'Students with 2+ UI case studies or live web projects.',
    applyUrl: '#sample-preview-only',
    isSample: true,
  },
];

export const ROADMAP_PREVIEW_TRACKS = {
  'Frontend Developer': {
    Beginner: [
      {
        stage: 'Stage 1 · Foundations',
        title: 'Web Foundations & Clean UI',
        skills: ['Semantic HTML5', 'Modern CSS & Flexbox/Grid', 'JavaScript ES6+', 'Git & GitHub'],
        project: 'Build a responsive personal developer portfolio with clean navigation.',
        milestones: [
          'Complete 10 semantic HTML/CSS layout challenges',
          'Push your first 3 repositories to GitHub with clear READMEs',
        ],
      },
      {
        stage: 'Stage 2 · Core Stack',
        title: 'React + Tailwind Production Skills',
        skills: ['React Components & Hooks', 'React Router', 'Tailwind CSS', 'REST API Fetching'],
        project: 'Create a searchable tech job tracker with saved bookmarks and filters.',
        milestones: [
          'Build reusable cards, modals, and form validation',
          'Handle loading, empty, and error UI states properly',
        ],
      },
      {
        stage: 'Stage 3 · Job Ready',
        title: 'Deployment, Testing & Interview Prep',
        skills: ['Form Validation', 'Accessibility (a11y)', 'GitHub Pages Deployment', 'JS Interview Q&A'],
        project: 'Ship a full-stack student dashboard connected to Supabase.',
        milestones: [
          'Deploy 2 live projects and link them on your resume',
          'Complete 30 JavaScript & React output-prediction questions',
        ],
      },
    ],
    Intermediate: [
      {
        stage: 'Stage 1 · Architecture',
        title: 'Component Architecture & State',
        skills: ['Custom Hooks', 'Context Patterns', 'Error Boundaries', 'Performance Profiling'],
        project: 'Refactor an app into modular UI primitives with clean loading/error states.',
        milestones: [
          'Eliminate prop-drilling using clean context providers',
          'Audit Lighthouse performance and accessibility scores',
        ],
      },
      {
        stage: 'Stage 2 · Full-Stack Integration',
        title: 'Auth, Database & Edge APIs',
        skills: ['Supabase Auth & RLS', 'Edge Functions', 'Optimistic UI', 'SEO Basics'],
        project: 'Build an AI-assisted resume checker with saved draft history.',
        milestones: [
          'Implement protected routes and form sanitization',
          'Connect a serverless endpoint safely with environment variables',
        ],
      },
      {
        stage: 'Stage 3 · Placements',
        title: 'System Design & Mock Interviews',
        skills: ['Frontend System Design', 'Web Security Basics', 'Code Reviews', 'Live Coding Prep'],
        project: 'Complete 5 timed technical + behavioral mock interviews.',
        milestones: [
          'Practice explaining project trade-offs clearly in 2 minutes',
          'Apply to 15 targeted internships/fresher roles with tailored resumes',
        ],
      },
    ],
  },
  'Data Analyst': {
    Beginner: [
      {
        stage: 'Stage 1 · Core Data',
        title: 'Spreadsheets & SQL Mastery',
        skills: ['Excel / Google Sheets', 'SQL Joins & Aggregations', 'Data Cleaning', 'Descriptive Stats'],
        project: 'Analyze a public Indian e-commerce dataset and summarize key trends.',
        milestones: [
          'Solve 40 SQL SELECT, GROUP BY, and JOIN queries',
          'Master pivot tables and lookup formulas',
        ],
      },
      {
        stage: 'Stage 2 · Python & BI',
        title: 'Python & Visual Storytelling',
        skills: ['Python Basics', 'Pandas & NumPy', 'Power BI / Tableau', 'Chart Design'],
        project: 'Build an interactive placement & hiring trends dashboard.',
        milestones: [
          'Clean messy CSV files with missing values in Pandas',
          'Publish 1 interactive BI dashboard with clear insights',
        ],
      },
      {
        stage: 'Stage 3 · Portfolio',
        title: 'Business Case Studies & Interviews',
        skills: ['KPI Framing', 'SQL Timed Practice', 'Resume Metrics', 'Case Walkthroughs'],
        project: 'Publish 2 end-to-end data case studies on GitHub.',
        milestones: [
          'Prepare crisp 1-page summaries for each case study',
          'Practice explaining insights to non-technical stakeholders',
        ],
      },
    ],
    Intermediate: [
      {
        stage: 'Stage 1 · Advanced SQL',
        title: 'Advanced SQL & Data Modeling',
        skills: ['Window Functions', 'CTEs', 'Query Optimization', 'Schema Design'],
        project: 'Design a clean analytics warehouse schema for student engagement.',
        milestones: [
          'Solve 25 medium/hard SQL window function problems',
          'Document star-schema relationships cleanly',
        ],
      },
      {
        stage: 'Stage 2 · Product Analytics',
        title: 'Experimentation & Product Metrics',
        skills: ['A/B Testing', 'Cohort Analysis', 'Python Automation', 'Executive Dashboards'],
        project: 'Run a simulated retention & funnel drop-off analysis.',
        milestones: [
          'Calculate conversion rates and cohort retention curves',
          'Automate weekly CSV reporting scripts',
        ],
      },
      {
        stage: 'Stage 3 · Interviews',
        title: 'Portfolio Polish & Mock Rounds',
        skills: ['Guesstimates', 'SQL Live Rounds', 'Stakeholder Storytelling', 'ATS Resume Polish'],
        project: 'Prepare 3 STAR-method analytical impact stories.',
        milestones: [
          'Complete 4 mock SQL + product case interviews',
          'Quantify impact across every resume bullet',
        ],
      },
    ],
  },
  'Backend Engineer': {
    Beginner: [
      {
        stage: 'Stage 1 · Core Backend',
        title: 'Programming & Relational Databases',
        skills: ['JavaScript / Python Core', 'PostgreSQL Basics', 'HTTP & REST Concepts', 'Git Workflow'],
        project: 'Design a normalized PostgreSQL schema for an internship portal.',
        milestones: [
          'Understand status codes, headers, JSON, and CRUD endpoints',
          'Write foreign keys and table constraints in SQL',
        ],
      },
      {
        stage: 'Stage 2 · Security & APIs',
        title: 'APIs, Auth & Security Basics',
        skills: ['REST API Design', 'JWT & Auth Flows', 'Input Validation', 'Row Level Security'],
        project: 'Build a secure bookmarking API with user authentication.',
        milestones: [
          'Protect endpoints so users only access their own records',
          'Validate and sanitize every incoming request payload',
        ],
      },
      {
        stage: 'Stage 3 · Production',
        title: 'Cloud Functions & Reliability',
        skills: ['Serverless Functions', 'Rate Limiting', 'Error Logging', 'DSA Foundations'],
        project: 'Deploy a serverless AI wrapper endpoint with rate-limit guards.',
        milestones: [
          'Keep all secret API keys inside server environment variables',
          'Solve 50 core array, hash map, and string DSA problems',
        ],
      },
    ],
    Intermediate: [
      {
        stage: 'Stage 1 · Database Depth',
        title: 'Database Performance & Security',
        skills: ['Indexing', 'RLS Policies', 'Transactions', 'SQL Query Plans'],
        project: 'Audit and harden a multi-tenant student database schema.',
        milestones: [
          'Benchmark slow queries using EXPLAIN ANALYZE',
          'Write comprehensive RLS policies for user & admin roles',
        ],
      },
      {
        stage: 'Stage 2 · AI & Microservices',
        title: 'Scalable APIs & AI Integration',
        skills: ['Edge Functions', 'Prompt Structuring', 'Caching', 'Webhook Handling'],
        project: 'Build a rate-limited Gemini AI microservice with structured JSON output.',
        milestones: [
          'Implement per-user daily quota enforcement in PostgreSQL',
          'Add clean fallback error responses for upstream API limits',
        ],
      },
      {
        stage: 'Stage 3 · System Design',
        title: 'System Design & Backend Interviews',
        skills: ['Caching & Queues', 'API Versioning', 'Debugging Drills', 'Backend Mock Prep'],
        project: 'Document architecture diagrams for 2 production systems.',
        milestones: [
          'Practice designing URL shorteners, job queues, and auth flows',
          'Prepare deep-dive walkthroughs of your strongest backend project',
        ],
      },
    ],
  },
  'AI / ML Engineer': {
    Beginner: [
      {
        stage: 'Stage 1 · Python & Math',
        title: 'Python, Linear Algebra & Data Prep',
        skills: ['Python', 'NumPy & Pandas', 'Probability Basics', 'Data Cleaning'],
        project: 'Build an exploratory analysis notebook on student placement data.',
        milestones: [
          'Write clean Python functions and list/dict comprehensions',
          'Visualize distributions and correlations clearly',
        ],
      },
      {
        stage: 'Stage 2 · Core ML',
        title: 'Supervised Learning & Evaluation',
        skills: ['Scikit-Learn', 'Regression & Classification', 'Train/Test Splits', 'Metrics'],
        project: 'Train and evaluate an internship-match scoring baseline model.',
        milestones: [
          'Understand overfitting, cross-validation, and precision/recall',
          'Compare 3 baseline models cleanly',
        ],
      },
      {
        stage: 'Stage 3 · Applied AI',
        title: 'LLM APIs & Portfolio Deployment',
        skills: ['Prompt Engineering', 'Gemini API Basics', 'FastAPI / Edge Functions', 'Evaluation'],
        project: 'Build a structured resume feedback tool powered by an LLM API.',
        milestones: [
          'Return reliable JSON outputs from LLM prompts',
          'Keep API keys secure on the server side',
        ],
      },
    ],
    Intermediate: [
      {
        stage: 'Stage 1 · Deep Learning & NLP',
        title: 'Embeddings, Search & Fine-Tuning Concepts',
        skills: ['Embeddings', 'Vector Similarity', 'RAG Fundamentals', 'PyTorch Basics'],
        project: 'Build a semantic search engine over sample career resources.',
        milestones: [
          'Compare keyword search vs. embedding similarity',
          'Measure retrieval quality with test queries',
        ],
      },
      {
        stage: 'Stage 2 · Production AI',
        title: 'Reliable LLM Systems & Guardrails',
        skills: ['Structured Outputs', 'Rate Limiting', 'Prompt Safety', 'Latency Optimization'],
        project: 'Ship an end-to-end AI interview simulator with evaluation rubrics.',
        milestones: [
          'Guard endpoints against prompt abuse and runaway token usage',
          'Log structured evaluations for continuous quality checks',
        ],
      },
      {
        stage: 'Stage 3 · Placements',
        title: 'ML System Design & Interviews',
        skills: ['ML System Design', 'Model Evaluation', 'Python Coding', 'Project Storytelling'],
        project: 'Write technical blog posts explaining 2 deployed AI projects.',
        milestones: [
          'Practice explaining bias-variance, RAG trade-offs, and eval metrics',
          'Prepare crisp answers on latency, cost, and data privacy',
        ],
      },
    ],
  },
};

export const INTERVIEW_QUESTION_BANK = {
  'Frontend Developer': [
    {
      id: 'fe-1',
      type: 'Technical',
      question:
        'What is the difference between state and props in React, and when should you lift state up?',
      hints: ['Ownership & mutability', 'Parent-child data flow', 'Shared sibling state'],
    },
    {
      id: 'fe-2',
      type: 'Technical',
      question:
        'How do you handle loading, empty, and error states cleanly when fetching data from an API?',
      hints: ['User feedback', 'Preventing crashes', 'Retry action & accessibility'],
    },
    {
      id: 'fe-3',
      type: 'HR / Behavioral',
      question:
        'Tell me about a time a UI feature broke right before a deadline or demo. How did you debug and fix it?',
      hints: ['Use STAR method (Situation, Task, Action, Result)', 'Mention concrete debugging steps'],
    },
  ],
  'Data Analyst': [
    {
      id: 'da-1',
      type: 'Technical',
      question:
        'Explain the difference between WHERE and HAVING in SQL with a practical student or sales example.',
      hints: ['Row-level vs. group-level filtering', 'Execution order before/after GROUP BY'],
    },
    {
      id: 'da-2',
      type: 'Technical',
      question:
        'How do you handle missing or duplicate values in a dataset before building a dashboard?',
      hints: ['Investigate why data is missing', 'Imputation vs. removal trade-offs', 'Documenting assumptions'],
    },
    {
      id: 'da-3',
      type: 'HR / Behavioral',
      question:
        'Describe a project where your data analysis led to a clear recommendation. How did you explain it simply?',
      hints: ['Lead with the key insight', 'Connect numbers to a clear decision'],
    },
  ],
  'Backend Engineer': [
    {
      id: 'be-1',
      type: 'Technical',
      question:
        'Why should secret API keys like a Gemini API key never be stored in React frontend code?',
      hints: ['Browser code is public', 'Inspect Element / network tab exposure', 'Use server-side functions + env vars'],
    },
    {
      id: 'be-2',
      type: 'Technical',
      question:
        'What is Row Level Security (RLS) in PostgreSQL, and why is it important for a student platform?',
      hints: ['Database-enforced authorization', 'Isolating user_id = auth.uid()', 'Defense in depth'],
    },
    {
      id: 'be-3',
      type: 'HR / Behavioral',
      question:
        'Tell me about a tricky bug you solved in an API or database query. What did you learn?',
      hints: ['Reproducing the bug', 'Logs/query inspection', 'Preventive check added afterward'],
    },
  ],
};

export const HOME_FAQS = [
  {
    question: 'Is CampusConnect AI free for college students?',
    answer:
      'Yes. Our core platform—student profile, career roadmap preview, saving opportunities, and basic career tools—is designed with a free student tier so anyone can start at ₹0. Advanced unlimited AI usage is planned as an optional Pro tier later.',
  },
  {
    question: 'Are the job and internship listings real?',
    answer:
      'We never invent fake employer listings. While Supabase is not yet connected, listings are clearly marked as "Sample Preview" so you can test searching, filtering, and saving. Once connected to our database, only admin-verified listings with real source links will carry a Verified badge.',
  },
  {
    question: 'How does the AI Career Roadmap work?',
    answer:
      'You choose your career goal, current skill level, and weekly study time. When the Gemini Edge Function is connected, it generates custom roadmaps and saves them to PostgreSQL. Until then, it runs transparently in Demo Preview Mode.',
  },
  {
    question: 'Is my resume and personal data safe?',
    answer:
      'In Demo Mode, profile and saved data stay in this browser and are not shared across devices. With Supabase connected, private student records are protected by PostgreSQL Row Level Security (RLS). Never enter sensitive personal information in the demo.',
  },
  {
    question: 'Which features work now, and what is planned?',
    answer:
      'Roadmap previews, resume tools, interview practice, sample opportunity search, and application tracking are available now. Demo Mode keeps data in this browser and uses sample listings and rule-based AI previews. Live accounts, synced data, Gemini AI, and verified job listings require Supabase setup. Student community and project collaboration are planned, not available yet.',
  },
];
