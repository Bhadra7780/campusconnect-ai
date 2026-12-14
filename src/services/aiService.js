import { ROADMAP_PREVIEW_TRACKS, INTERVIEW_QUESTION_BANK } from '../assets/sampleData.js';
import { ROLE_BENCHMARKS, LEVEL_SCORE } from '../assets/roleBenchmarks.js';
import { isSupabaseConfigured, supabase } from './supabaseClient.js';

/**
 * Generates a personalized career roadmap via secure Edge Function (or Demo Mode).
 */
export async function generateCareerRoadmap({ goal, level, hoursPerWeek }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.functions.invoke('ai-career-assistant', {
      body: {
        action: 'roadmap',
        payload: { goal, level, hoursPerWeek },
      },
    });
    if (!error && data?.stages) {
      return { ...data, isDemo: false };
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 400));

  const track =
    ROADMAP_PREVIEW_TRACKS[goal]?.[level] ||
    ROADMAP_PREVIEW_TRACKS['Frontend Developer'].Beginner;

  const multiplier = hoursPerWeek <= 5 ? 1.5 : hoursPerWeek >= 15 ? 0.75 : 1;
  const totalWeeks = Math.round(10 * multiplier);

  return {
    isDemo: true,
    goal,
    level,
    hoursPerWeek,
    estimatedWeeks: totalWeeks,
    summary: `Demo Mode roadmap for ${goal} (${level} level) studying ~${hoursPerWeek} hrs/week. Connect Supabase Edge Functions + Gemini API for live custom AI generation.`,
    stages: track.map((stage, idx) => ({
      ...stage,
      id: `stage-${idx + 1}`,
      completed: false,
    })),
  };
}

/**
 * Module 3: Profile-aware AI Career Mentor conversation.
 */
export async function askCareerMentor({ profile, history = [], message }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.functions.invoke('ai-career-assistant', {
      body: {
        action: 'mentor_chat',
        payload: { profile, history, message },
      },
    });
    if (!error && data?.reply) {
      return { ...data, isDemo: false };
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 450));

  const targetRole = profile?.targetRole || 'Frontend Developer';
  const benchmark =
    ROLE_BENCHMARKS[targetRole] || ROLE_BENCHMARKS['Frontend Developer'];
  const currentSkills = (profile?.skills || []).map((s) => s.toLowerCase());
  const missingSkills = benchmark.skills
    .filter((req) => !currentSkills.some((cs) => req.name.toLowerCase().includes(cs) || cs.includes(req.name.toLowerCase())))
    .map((req) => req.name);

  const degreeText = [profile?.degree, profile?.branch, profile?.currentYear]
    .filter(Boolean)
    .join(' · ');

  const lowerMsg = message.toLowerCase();
  let lead = `Based on your profile (${degreeText || 'Student'} targeting **${targetRole}** at **${profile?.experienceLevel || 'Beginner'}** level), here is your focused plan:`;

  if (lowerMsg.includes('project')) {
    lead = `For ${targetRole} (${degreeText || 'college portfolio'}), build practical projects that prove real engineering skills rather than basic tutorials:`;
  } else if (lowerMsg.includes('interview')) {
    lead = `To prepare for ${targetRole} interviews as a ${profile?.currentYear || 'student'}, focus on clear fundamentals plus walking through your projects:`;
  } else if (lowerMsg.includes('role') || lowerMsg.includes('path')) {
    lead = `Given your background (${degreeText || 'Engineering/Tech'}) and skills (${(profile?.skills || []).join(', ') || 'getting started'}), these roles align well:`;
  }

  return {
    isDemo: true,
    reply: `${lead} Start by strengthening ${missingSkills.slice(0, 3).join(', ') || 'your core projects'} and tracking weekly milestones below.`,
    recommendedRoles: [targetRole, 'Software Engineer', 'Full Stack Developer'].filter(
      (v, i, a) => a.indexOf(v) === i
    ),
    missingSkills: missingSkills.slice(0, 6),
    weeklyTasks: missingSkills.slice(0, 3).map(
      (sk, idx) => `Week ${idx + 1}: Learn ${sk} fundamentals and build a small practice exercise`
    ),
    suggestedProjects: benchmark.projects,
    interviewTopics: benchmark.interviewTopics,
  };
}

/**
 * Module 4: Interactive Skill Gap Analyzer against general role expectations.
 */
export function computeSkillGapReport({ targetRole, studentSkills = [] }) {
  const benchmark =
    ROLE_BENCHMARKS[targetRole] || ROLE_BENCHMARKS['Frontend Developer'];

  const normalizedMap = new Map();
  studentSkills.forEach((s) => {
    if (s?.name) {
      normalizedMap.set(s.name.trim().toLowerCase(), s.proficiency || 'Beginner');
    }
  });

  const comparison = benchmark.skills.map((req) => {
    let matchedLevel = 'Missing';
    const reqLower = req.name.toLowerCase();
    for (const [skillName, prof] of normalizedMap.entries()) {
      if (reqLower.includes(skillName) || skillName.includes(reqLower)) {
        matchedLevel = prof;
        break;
      }
    }

    const currentScore = LEVEL_SCORE[matchedLevel] || 0;
    const targetScore = LEVEL_SCORE[req.targetLevel] || 2;
    const gap = Math.max(0, targetScore - currentScore);

    return {
      ...req,
      currentLevel: matchedLevel,
      currentScore,
      targetScore,
      gap,
      status:
        matchedLevel === 'Missing'
          ? 'Missing'
          : gap === 0
            ? 'Ready'
            : 'Needs Practice',
    };
  });

  const maxPoints = comparison.reduce((sum, item) => sum + item.targetScore, 0);
  const earnedPoints = comparison.reduce(
    (sum, item) => sum + Math.min(item.currentScore, item.targetScore),
    0
  );
  const readinessScore = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;

  const existingSkills = comparison.filter((c) => c.currentLevel !== 'Missing');
  const missingSkills = comparison.filter((c) => c.currentLevel === 'Missing');
  const beginnerSkills = studentSkills.filter((s) => s.proficiency === 'Beginner');
  const intermediateSkills = studentSkills.filter((s) => s.proficiency === 'Intermediate');
  const advancedSkills = studentSkills.filter((s) => s.proficiency === 'Advanced');

  const learningOrder = [...comparison]
    .filter((c) => c.gap > 0)
    .sort((a, b) => a.priority - b.priority);

  const nextAction =
    learningOrder.length > 0
      ? `Focus next on "${learningOrder[0].name}" (currently ${learningOrder[0].currentLevel}, target ${learningOrder[0].targetLevel}).`
      : `Great coverage for ${targetRole}! Build one capstone project and start mock interviews.`;

  return {
    targetRole,
    roleSummary: benchmark.summary,
    disclaimer:
      'General industry role benchmark for guidance only—always check specific employer listings for exact requirements.',
    readinessScore,
    comparison,
    existingSkills,
    missingSkills,
    beginnerSkills,
    intermediateSkills,
    advancedSkills,
    learningOrder,
    suggestedProjects: benchmark.projects,
    resources: benchmark.resources,
    nextAction,
  };
}

/**
 * Module 5: Honest Resume Analyzer & Bullet Improver (never invents facts).
 */
export async function analyzeResumeDraft(resume) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.functions.invoke('ai-career-assistant', {
      body: {
        action: 'resume_analyze',
        payload: resume,
      },
    });
    if (!error && data?.improvements) {
      return { ...data, isDemo: false };
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 350));

  const strengths = [];
  const improvements = [];
  const bulletSuggestions = [];
  let score = 35;

  const hasNameAndRole = Boolean(resume.fullName?.trim() && resume.targetRole?.trim());
  const hasSummary = Boolean(resume.summary?.trim().length >= 50);
  const skillsList = (resume.skills || '').split(',').map((s) => s.trim()).filter(Boolean);
  const hasEducation = Array.isArray(resume.education) && resume.education.some((e) => e.institution?.trim());
  const projects = Array.isArray(resume.projects) ? resume.projects.filter((p) => p.title?.trim()) : [];
  const hasProjects = projects.length > 0;
  const hasLinks = Boolean(resume.githubUrl?.trim() || resume.linkedinUrl?.trim());

  if (hasNameAndRole) {
    score += 10;
    strengths.push('Clear candidate name and target role headline.');
  } else {
    improvements.push('Add your full name and a clear target job/internship title.');
  }

  if (hasEducation) {
    score += 10;
    strengths.push('Education section includes college and degree details.');
  } else {
    improvements.push('Add your college, degree, and expected graduation year.');
  }

  if (hasSummary) {
    score += 10;
    strengths.push('Focused career summary clearly frames your background.');
  } else {
    improvements.push('Write a concise 2–3 line summary mentioning your skills and target role.');
  }

  if (skillsList.length >= 5) {
    score += 15;
    strengths.push(`${skillsList.length} technical skills listed for ATS keyword clarity.`);
  } else {
    improvements.push('Add at least 5–8 relevant technical skills you have genuinely practiced.');
  }

  if (hasProjects) {
    score += 15;
    strengths.push(`Includes ${projects.length} hands-on project(s)—vital for freshers.`);
    const hasNumbers = projects.some((p) => /\d/.test(p.impact || ''));
    if (hasNumbers) {
      score += 5;
      strengths.push('Project descriptions include measurable numbers or scope.');
    } else {
      improvements.push('Add a concrete metric or scope to your project bullets (e.g., API endpoints built, load speed, or users tested).');
    }

    projects.slice(0, 2).forEach((proj) => {
      bulletSuggestions.push(
        `Action-verb rewrite idea for "${proj.title}": "Built ${proj.title} using ${proj.techStack || 'relevant stack'} to ${proj.impact ? proj.impact.replace(/^[A-Z]/, (c) => c.toLowerCase()) : 'solve a practical student workflow'}."`
      );
    });
  } else {
    improvements.push('Add 1–2 academic or personal projects explaining what you built and the tools used.');
  }

  if (!hasLinks) {
    improvements.push('Include your GitHub or LinkedIn URL so recruiters can verify your code and profile.');
  }

  const benchmark =
    ROLE_BENCHMARKS[resume.targetRole] || ROLE_BENCHMARKS['Frontend Developer'];
  const lowerSkills = skillsList.map((s) => s.toLowerCase());
  const missingKeywords = benchmark.skills
    .map((b) => b.name)
    .filter((req) => !lowerSkills.some((s) => req.toLowerCase().includes(s) || s.includes(req.toLowerCase())));

  const atsChecklist = [
    { label: 'Target role specified in header', passed: hasNameAndRole },
    { label: 'Education details included', passed: hasEducation },
    { label: '5+ technical skills listed', passed: skillsList.length >= 5 },
    { label: 'Projects with clear impact included', passed: hasProjects },
    { label: 'GitHub or LinkedIn link present', passed: hasLinks },
  ];

  return {
    isDemo: true,
    score: Math.min(score, 100),
    note: 'Rule-Based Resume Checker (Demo Mode — connect Gemini Edge Function for AI rewriting). Only reviews details you provided.',
    strengths,
    improvements,
    missingKeywords,
    bulletSuggestions,
    atsChecklist,
  };
}

/**
 * Evaluates a student's mock interview answer.
 */
export async function evaluateInterviewAnswer({ role, question, answer }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.functions.invoke('ai-career-assistant', {
      body: {
        action: 'interview_feedback',
        payload: { role, question, answer },
      },
    });
    if (!error && data?.feedback) {
      return { ...data, isDemo: false };
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 350));

  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const hasExample = /example|project|built|used|because|when/i.test(answer);

  return {
    isDemo: true,
    note: 'Demo Mode Evaluation (connect Gemini Edge Function for personalized AI coaching).',
    clarityRating: wordCount >= 35 ? 'Good Depth' : 'Too Brief',
    feedback:
      wordCount < 20
        ? 'Your answer is quite short. Aim for 3–5 clear sentences: define the concept, explain why it matters, and share a real project example.'
        : hasExample
          ? 'Strong structure! You included practical context/examples, which interviewers look for in freshers.'
          : 'Clear explanation—try adding one concrete example from a college project or internship to make your answer memorable.',
    nextTip: 'Keep answers structured: Definition → Practical Use Case → Your Project Example.',
  };
}

export function getInterviewQuestionsForRole(role) {
  return (
    INTERVIEW_QUESTION_BANK[role] ||
    INTERVIEW_QUESTION_BANK['Frontend Developer']
  );
}
