// General industry role skill expectations for student skill-gap assessment.
// Clearly labelled as general career guidance—not specific employer job postings.

export const ROLE_BENCHMARKS = {
  'Java Backend Developer': {
    summary: 'Builds server-side APIs, business logic, and relational database services using Java.',
    skills: [
      { name: 'Java', targetLevel: 'Intermediate', priority: 1, category: 'Language' },
      { name: 'OOP & Collections', targetLevel: 'Intermediate', priority: 2, category: 'Core CS' },
      { name: 'SQL', targetLevel: 'Intermediate', priority: 3, category: 'Database' },
      { name: 'JDBC', targetLevel: 'Beginner', priority: 4, category: 'Database' },
      { name: 'Spring Boot', targetLevel: 'Intermediate', priority: 5, category: 'Framework' },
      { name: 'REST APIs', targetLevel: 'Intermediate', priority: 6, category: 'Architecture' },
      { name: 'Git', targetLevel: 'Beginner', priority: 7, category: 'Tools' },
      { name: 'Unit Testing (JUnit)', targetLevel: 'Beginner', priority: 8, category: 'Quality' },
    ],
    projects: [
      'Student Course & Attendance REST API using Spring Boot + PostgreSQL',
      'Expense Tracker Backend with JWT Auth and Pagination',
    ],
    resources: [
      { title: 'Oracle Java Tutorials', url: 'https://docs.oracle.com/javase/tutorial/' },
      { title: 'Spring Boot Official Guides', url: 'https://spring.io/guides' },
      { title: 'SQLBolt Interactive SQL', url: 'https://sqlbolt.com/' },
    ],
    interviewTopics: [
      'OOP principles, abstract class vs interface, HashMap internals',
      'Spring Boot dependency injection, JPA/Hibernate N+1 basics',
      'SQL joins, indexing, HTTP status codes & REST design',
    ],
  },
  'Frontend Developer': {
    summary: 'Builds accessible, responsive web interfaces and connects client applications to APIs.',
    skills: [
      { name: 'HTML/CSS', targetLevel: 'Intermediate', priority: 1, category: 'Web Core' },
      { name: 'JavaScript', targetLevel: 'Intermediate', priority: 2, category: 'Language' },
      { name: 'React', targetLevel: 'Intermediate', priority: 3, category: 'Framework' },
      { name: 'Tailwind CSS', targetLevel: 'Intermediate', priority: 4, category: 'Styling' },
      { name: 'REST APIs', targetLevel: 'Beginner', priority: 5, category: 'Integration' },
      { name: 'Git', targetLevel: 'Beginner', priority: 6, category: 'Tools' },
      { name: 'Accessibility', targetLevel: 'Beginner', priority: 7, category: 'UX' },
    ],
    projects: [
      'Responsive Job & Internship Tracker with Search, Filters & Local/DB Persistence',
      'Developer Portfolio + Interactive Resume Preview Tool',
    ],
    resources: [
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/' },
      { title: 'React Official Docs', url: 'https://react.dev/learn' },
      { title: 'Tailwind CSS Docs', url: 'https://tailwindcss.com/docs' },
    ],
    interviewTopics: [
      'JavaScript closures, promises, event loop, array methods',
      'React hooks (useState, useEffect, useMemo), controlled forms, state lifting',
      'Responsive CSS Grid/Flexbox and web accessibility (ARIA, semantic HTML)',
    ],
  },
  'Python Developer': {
    summary: 'Writes clean Python applications, automation scripts, APIs, and data-processing backends.',
    skills: [
      { name: 'Python', targetLevel: 'Intermediate', priority: 1, category: 'Language' },
      { name: 'Data Structures', targetLevel: 'Intermediate', priority: 2, category: 'Core CS' },
      { name: 'SQL', targetLevel: 'Intermediate', priority: 3, category: 'Database' },
      { name: 'FastAPI / Django', targetLevel: 'Intermediate', priority: 4, category: 'Framework' },
      { name: 'REST APIs', targetLevel: 'Beginner', priority: 5, category: 'Architecture' },
      { name: 'Git', targetLevel: 'Beginner', priority: 6, category: 'Tools' },
      { name: 'Pytest', targetLevel: 'Beginner', priority: 7, category: 'Quality' },
    ],
    projects: [
      'Campus Study Planner API using FastAPI + PostgreSQL + Pytest',
      'CLI / Web Resume Keyword Extractor in Python',
    ],
    resources: [
      { title: 'Python Official Tutorial', url: 'https://docs.python.org/3/tutorial/' },
      { title: 'FastAPI Documentation', url: 'https://fastapi.tiangolo.com/' },
      { title: 'SQLBolt Interactive SQL', url: 'https://sqlbolt.com/' },
    ],
    interviewTopics: [
      'Lists vs tuples vs sets, decorators, generators, virtual environments',
      'FastAPI / Django request lifecycle & ORM queries',
      'Database normalization and writing unit tests with Pytest',
    ],
  },
  'Full Stack Developer': {
    summary: 'Designs end-to-end web products across frontend UI, backend APIs, and relational databases.',
    skills: [
      { name: 'HTML/CSS', targetLevel: 'Intermediate', priority: 1, category: 'Frontend' },
      { name: 'JavaScript', targetLevel: 'Intermediate', priority: 2, category: 'Language' },
      { name: 'React', targetLevel: 'Intermediate', priority: 3, category: 'Frontend' },
      { name: 'Node.js / Express', targetLevel: 'Intermediate', priority: 4, category: 'Backend' },
      { name: 'SQL / PostgreSQL', targetLevel: 'Intermediate', priority: 5, category: 'Database' },
      { name: 'Authentication & Security', targetLevel: 'Beginner', priority: 6, category: 'Security' },
      { name: 'Git', targetLevel: 'Beginner', priority: 7, category: 'Tools' },
    ],
    projects: [
      'Full-Stack Student Mentorship & Task Platform with Auth & RLS',
      'URL Shortener & Analytics Dashboard with PostgreSQL',
    ],
    resources: [
      { title: 'Full Stack Open', url: 'https://fullstackopen.com/en/' },
      { title: 'PostgreSQL Tutorial', url: 'https://www.postgresql.org/docs/' },
      { title: 'React Official Docs', url: 'https://react.dev/learn' },
    ],
    interviewTopics: [
      'Frontend-to-backend data flow, CORS, JWT vs session cookies',
      'SQL schema design, foreign keys, and Row Level Security concepts',
      'Debugging network errors, state management, and deployment basics',
    ],
  },
  'Data Analyst': {
    summary: 'Cleans, models, and visualizes datasets to uncover actionable product and business insights.',
    skills: [
      { name: 'Excel / Spreadsheets', targetLevel: 'Intermediate', priority: 1, category: 'Analysis' },
      { name: 'SQL', targetLevel: 'Intermediate', priority: 2, category: 'Database' },
      { name: 'Python', targetLevel: 'Beginner', priority: 3, category: 'Language' },
      { name: 'Pandas', targetLevel: 'Beginner', priority: 4, category: 'Data Prep' },
      { name: 'Data Visualization', targetLevel: 'Intermediate', priority: 5, category: 'BI' },
      { name: 'Statistics Basics', targetLevel: 'Beginner', priority: 6, category: 'Math' },
    ],
    projects: [
      'Indian E-Commerce Funnel & Cohort Analysis Notebook + Dashboard',
      'Campus Placement Outcomes Exploratory SQL & Power BI Report',
    ],
    resources: [
      { title: 'SQLBolt Interactive SQL', url: 'https://sqlbolt.com/' },
      { title: 'Pandas Getting Started', url: 'https://pandas.pydata.org/docs/getting_started/index.html' },
      { title: 'Kaggle Learn', url: 'https://www.kaggle.com/learn' },
    ],
    interviewTopics: [
      'SQL JOINs, GROUP BY, HAVING, CTEs, and Window Functions',
      'Handling missing values, outliers, and misleading averages',
      'Explaining KPI drops clearly to non-technical stakeholders',
    ],
  },
  'Software Engineer': {
    summary: 'Solves core engineering problems with strong DSA, CS fundamentals, databases, and clean code.',
    skills: [
      { name: 'Data Structures & Algorithms', targetLevel: 'Intermediate', priority: 1, category: 'Core CS' },
      { name: 'Java / Python / C++', targetLevel: 'Intermediate', priority: 2, category: 'Language' },
      { name: 'OOP', targetLevel: 'Intermediate', priority: 3, category: 'Design' },
      { name: 'SQL & DBMS', targetLevel: 'Intermediate', priority: 4, category: 'Database' },
      { name: 'OS & Networking Basics', targetLevel: 'Beginner', priority: 5, category: 'Core CS' },
      { name: 'Git', targetLevel: 'Beginner', priority: 6, category: 'Tools' },
    ],
    projects: [
      'Searchable Task Scheduler with Priority Queue & REST Backend',
      'Collaborative Notes App with Database Persistence & Unit Tests',
    ],
    resources: [
      { title: 'roadmap.sh Computer Science', url: 'https://roadmap.sh/computer-science' },
      { title: 'Git Official Handbook', url: 'https://git-scm.com/book/en/v2' },
    ],
    interviewTopics: [
      'Arrays, hash maps, trees, graphs, recursion, and time/space complexity',
      'DBMS ACID properties, normalization, indexes, and deadlocks',
      'Clean code walkthrough of your strongest deployed project',
    ],
  },
};

export const LEVEL_SCORE = {
  Missing: 0,
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};
