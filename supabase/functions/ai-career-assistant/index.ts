// Supabase Edge Function: ai-career-assistant
// Keeps GEMINI_API_KEY strictly on the server, verifies logged-in student JWT,
// and enforces a daily per-user request limit to prevent quota abuse.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const DAILY_LIMIT = 25;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authentication required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY') ?? '';

    if (!geminiApiKey) {
      return new Response(JSON.stringify({ error: 'GEMINI_API_KEY is not configured on server' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify user JWT
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid or expired session' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Enforce daily rate limit using server-side service role client
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count } = await adminClient
      .from('ai_usage_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', since);

    if ((count ?? 0) >= DAILY_LIMIT) {
      return new Response(
        JSON.stringify({ error: 'Daily AI limit reached (25 requests/day). Please try again tomorrow.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const action = String(body?.action || '').slice(0, 40);
    const payload = body?.payload || {};

    let prompt = '';

    if (action === 'roadmap') {
      const goal = String(payload.goal || 'Software Engineer').slice(0, 100);
      const level = String(payload.level || 'Beginner').slice(0, 40);
      const hours = Number(payload.hoursPerWeek) || 10;
      prompt = `Create a 3-stage career roadmap in JSON for a college student targeting "${goal}" at "${level}" level with ${hours} hours/week. Return JSON with keys: estimatedWeeks (number), summary (string), stages (array of 3 objects each with stage, title, skills array, project string, milestones array).`;
    } else if (action === 'mentor_chat') {
      const profile = payload.profile || {};
      const question = String(payload.message || '').slice(0, 1200);
      const history = Array.isArray(payload.history) ? payload.history.slice(-6) : [];
      prompt = `You are CampusConnect AI Career Mentor for college students and freshers in India.
Student Profile:
- Degree/Branch: ${String(profile.degree || '')} ${String(profile.branch || '')}
- Current Year: ${String(profile.currentYear || '')}
- Experience: ${String(profile.experienceLevel || 'Beginner')}
- Current Skills: ${(Array.isArray(profile.skills) ? profile.skills : []).join(', ')}
- Interests: ${(Array.isArray(profile.interests) ? profile.interests : []).join(', ')}
- Target Role: ${String(profile.targetRole || 'Software Engineer')}

Recent conversation: ${JSON.stringify(history)}
Student message: "${question}"

Respond in JSON with keys:
- reply (clear encouraging mentor explanation in plain English)
- recommendedRoles (array of up to 3 role strings)
- missingSkills (array of strings)
- weeklyTasks (array of 3 actionable weekly task strings)
- suggestedProjects (array of 2 practical project ideas)
- interviewTopics (array of 3 preparation topics)
Never invent fake companies or guaranteed job claims.`;
    } else if (action === 'resume_analyze') {
      const resumeText = JSON.stringify(payload).slice(0, 4500);
      prompt = `You are an honest ATS & fresher resume reviewer. STRICT RULE: NEVER invent qualifications, certificates, skills, internships, marks, or work experience not present in the student's input.
Analyze this resume JSON and return JSON with keys:
- score (number 0-100)
- note (short disclaimer)
- strengths (array of strings)
- improvements (array of strings)
- missingKeywords (array of strings for their targetRole)
- bulletSuggestions (array of strings showing stronger wording based ONLY on their provided projects/experience)
- atsChecklist (array of objects with label and passed boolean)
Resume data: ${resumeText}`;
    } else if (action === 'interview_feedback') {
      const role = String(payload.role || 'Software Engineer').slice(0, 80);
      const question = String(payload.question || '').slice(0, 400);
      const answer = String(payload.answer || '').slice(0, 1500);
      prompt = `Evaluate this student's interview answer for "${role}". Question: "${question}". Answer: "${answer}". Return JSON with keys: clarityRating (string), feedback (string), nextTip (string).`;
    } else {
      return new Response(JSON.stringify({ error: 'Unsupported action' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const geminiResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!geminiResp.ok) {
      return new Response(JSON.stringify({ error: 'Upstream AI request failed' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const geminiJson = await geminiResp.json();
    const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    await adminClient.from('ai_usage_logs').insert({
      user_id: user.id,
      action,
    });

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err?.message || 'Unexpected server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
