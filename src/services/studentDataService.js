import { isSupabaseConfigured, supabase } from './supabaseClient.js';
import { SAMPLE_OPPORTUNITIES } from '../assets/sampleData.js';

function getLocalStoreKey(userId) {
  return `campusconnect_student_workspace_${userId || 'demo'}_v1`;
}

function readLocalWorkspace(userId) {
  try {
    const raw = window.localStorage.getItem(getLocalStoreKey(userId));
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore parse errors
  }
  return {
    skills: [],
    learningTasks: [],
    roadmaps: [],
    assessments: [],
    conversations: [],
    resume: null,
    resumeVersions: [],
    applications: [],
    customOpportunities: [],
    activities: [],
  };
}

function writeLocalWorkspace(userId, next) {
  try {
    window.localStorage.setItem(getLocalStoreKey(userId), JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
}

function appendLocalActivity(workspace, text, category = 'General') {
  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    text,
    category,
    createdAt: new Date().toISOString(),
  };
  return [entry, ...(workspace.activities || [])].slice(0, 20);
}

function useLiveDb(user) {
  return Boolean(isSupabaseConfigured && supabase && user && !user.isDemo);
}

// =============================================================================
// 1. STUDENT SKILLS
// =============================================================================
export async function fetchStudentSkills(user) {
  if (useLiveDb(user)) {
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return readLocalWorkspace(user?.id).skills || [];
}

export async function upsertStudentSkill(user, { name, proficiency = 'Beginner', category = 'Technical' }) {
  const cleanName = name.trim();
  if (!cleanName) throw new Error('Skill name is required.');

  if (useLiveDb(user)) {
    const { data, error } = await supabase
      .from('skills')
      .upsert(
        { user_id: user.id, name: cleanName, proficiency, category },
        { onConflict: 'user_id,name' }
      )
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const ws = readLocalWorkspace(user?.id);
  const existingIdx = (ws.skills || []).findIndex(
    (s) => s.name.toLowerCase() === cleanName.toLowerCase()
  );
  const record = {
    id: existingIdx >= 0 ? ws.skills[existingIdx].id : `sk-${Date.now()}`,
    name: cleanName,
    proficiency,
    category,
    created_at: new Date().toISOString(),
  };
  const nextSkills = [...(ws.skills || [])];
  if (existingIdx >= 0) nextSkills[existingIdx] = record;
  else nextSkills.unshift(record);

  writeLocalWorkspace(user?.id, {
    ...ws,
    skills: nextSkills,
    activities: appendLocalActivity(ws, `Updated skill: ${cleanName} (${proficiency})`, 'Skills'),
  });
  return record;
}

export async function deleteStudentSkill(user, skillId) {
  if (useLiveDb(user)) {
    const { error } = await supabase
      .from('skills')
      .delete()
      .eq('id', skillId)
      .eq('user_id', user.id);
    if (error) throw error;
    return;
  }
  const ws = readLocalWorkspace(user?.id);
  writeLocalWorkspace(user?.id, {
    ...ws,
    skills: (ws.skills || []).filter((s) => s.id !== skillId),
  });
}

// =============================================================================
// 2. WEEKLY LEARNING TASKS
// =============================================================================
export async function fetchLearningTasks(user) {
  if (useLiveDb(user)) {
    const { data, error } = await supabase
      .from('learning_tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return readLocalWorkspace(user?.id).learningTasks || [];
}

export async function createLearningTask(user, { title, weekNumber = 1, category = 'Skill', dueDate = '' }) {
  const cleanTitle = title.trim();
  if (!cleanTitle) throw new Error('Task title is required.');

  if (useLiveDb(user)) {
    const { data, error } = await supabase
      .from('learning_tasks')
      .insert({
        user_id: user.id,
        title: cleanTitle,
        week_number: Number(weekNumber) || 1,
        category,
        due_date: dueDate || null,
        is_completed: false,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const ws = readLocalWorkspace(user?.id);
  const task = {
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    title: cleanTitle,
    week_number: Number(weekNumber) || 1,
    category,
    due_date: dueDate || null,
    is_completed: false,
    created_at: new Date().toISOString(),
  };
  writeLocalWorkspace(user?.id, {
    ...ws,
    learningTasks: [task, ...(ws.learningTasks || [])],
    activities: appendLocalActivity(ws, `Added learning task: ${cleanTitle}`, 'Roadmap'),
  });
  return task;
}

export async function toggleLearningTask(user, task) {
  const nextVal = !task.is_completed;
  if (useLiveDb(user)) {
    const { error } = await supabase
      .from('learning_tasks')
      .update({ is_completed: nextVal })
      .eq('id', task.id)
      .eq('user_id', user.id);
    if (error) throw error;
    return nextVal;
  }
  const ws = readLocalWorkspace(user?.id);
  const nextTasks = (ws.learningTasks || []).map((t) =>
    t.id === task.id ? { ...t, is_completed: nextVal } : t
  );
  writeLocalWorkspace(user?.id, {
    ...ws,
    learningTasks: nextTasks,
    activities: appendLocalActivity(
      ws,
      `${nextVal ? 'Completed' : 'Reopened'} task: ${task.title}`,
      'Roadmap'
    ),
  });
  return nextVal;
}

export async function deleteLearningTask(user, taskId) {
  if (useLiveDb(user)) {
    const { error } = await supabase
      .from('learning_tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', user.id);
    if (error) throw error;
    return;
  }
  const ws = readLocalWorkspace(user?.id);
  writeLocalWorkspace(user?.id, {
    ...ws,
    learningTasks: (ws.learningTasks || []).filter((t) => t.id !== taskId),
  });
}

// =============================================================================
// 3. SKILL ASSESSMENTS (Module 4)
// =============================================================================
export async function fetchSkillAssessments(user) {
  if (useLiveDb(user)) {
    const { data, error } = await supabase
      .from('skill_assessments')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);
    if (error) throw error;
    return data || [];
  }
  return readLocalWorkspace(user?.id).assessments || [];
}

export async function saveSkillAssessment(user, { targetRole, readinessScore, report }) {
  if (useLiveDb(user)) {
    const { data, error } = await supabase
      .from('skill_assessments')
      .insert({
        user_id: user.id,
        target_role: targetRole,
        readiness_score: readinessScore,
        report_json: report,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const ws = readLocalWorkspace(user?.id);
  const record = {
    id: `assess-${Date.now()}`,
    target_role: targetRole,
    readiness_score: readinessScore,
    report_json: report,
    created_at: new Date().toISOString(),
  };
  writeLocalWorkspace(user?.id, {
    ...ws,
    assessments: [record, ...(ws.assessments || [])].slice(0, 10),
    activities: appendLocalActivity(
      ws,
      `Assessed readiness for ${targetRole}: ${readinessScore}%`,
      'Skill Gap'
    ),
  });
  return record;
}

// =============================================================================
// 4. AI CONVERSATIONS (Module 3)
// =============================================================================
export async function fetchAiConversations(user) {
  if (useLiveDb(user)) {
    const { data, error } = await supabase
      .from('ai_conversations')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(10);
    if (error) throw error;
    return data || [];
  }
  return readLocalWorkspace(user?.id).conversations || [];
}

export async function saveAiConversation(user, { id, title, targetRole, messages }) {
  if (useLiveDb(user)) {
    if (id && !String(id).startsWith('conv-')) {
      const { data, error } = await supabase
        .from('ai_conversations')
        .update({ title, target_role: targetRole, messages_json: messages })
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    const { data, error } = await supabase
      .from('ai_conversations')
      .insert({
        user_id: user.id,
        title,
        target_role: targetRole,
        messages_json: messages,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const ws = readLocalWorkspace(user?.id);
  const convId = id || `conv-${Date.now()}`;
  const record = {
    id: convId,
    title,
    target_role: targetRole,
    messages_json: messages,
    updated_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };
  const existing = ws.conversations || [];
  const idx = existing.findIndex((c) => c.id === convId);
  const nextConvs = [...existing];
  if (idx >= 0) nextConvs[idx] = record;
  else nextConvs.unshift(record);

  writeLocalWorkspace(user?.id, {
    ...ws,
    conversations: nextConvs.slice(0, 10),
    activities: appendLocalActivity(ws, `Consulted AI Career Mentor (${targetRole})`, 'AI Mentor'),
  });
  return record;
}

export async function deleteAiConversation(user, conversationId) {
  if (useLiveDb(user)) {
    const { error } = await supabase
      .from('ai_conversations')
      .delete()
      .eq('id', conversationId)
      .eq('user_id', user.id);
    if (error) throw error;
    return;
  }

  const ws = readLocalWorkspace(user?.id);
  writeLocalWorkspace(user?.id, {
    ...ws,
    conversations: (ws.conversations || []).filter((conversation) => conversation.id !== conversationId),
  });
}

// =============================================================================
// 5. RESUMES & VERSIONS (Module 5)
// =============================================================================
export async function fetchResumeData(user) {
  if (useLiveDb(user)) {
    const { data: resume } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: versions } = await supabase
      .from('resume_versions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(8);

    return { resume: resume || null, versions: versions || [] };
  }
  const ws = readLocalWorkspace(user?.id);
  return {
    resume: ws.resume || null,
    versions: ws.resumeVersions || [],
  };
}

export async function saveResumeData(user, { title, sections, aiScore = null, aiFeedback = null }) {
  if (useLiveDb(user)) {
    const { data: existing } = await supabase
      .from('resumes')
      .select('id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    if (existing?.id) {
      const { data, error } = await supabase
        .from('resumes')
        .update({
          title,
          sections_json: sections,
          last_ai_score: aiScore,
          last_ai_feedback_json: aiFeedback,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .eq('user_id', user.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const { data, error } = await supabase
      .from('resumes')
      .insert({
        user_id: user.id,
        title,
        sections_json: sections,
        last_ai_score: aiScore,
        last_ai_feedback_json: aiFeedback,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const ws = readLocalWorkspace(user?.id);
  const record = {
    id: ws.resume?.id || `res-${Date.now()}`,
    title,
    sections_json: sections,
    last_ai_score: aiScore,
    last_ai_feedback_json: aiFeedback,
    updated_at: new Date().toISOString(),
  };
  writeLocalWorkspace(user?.id, {
    ...ws,
    resume: record,
    activities: appendLocalActivity(ws, `Saved resume: ${title}`, 'Resume'),
  });
  return record;
}

export async function saveResumeVersion(user, { resumeId, versionLabel, templateName, snapshot }) {
  if (useLiveDb(user) && resumeId) {
    const { data, error } = await supabase
      .from('resume_versions')
      .insert({
        resume_id: resumeId,
        user_id: user.id,
        version_label: versionLabel,
        template_name: templateName,
        snapshot_json: snapshot,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const ws = readLocalWorkspace(user?.id);
  const version = {
    id: `rv-${Date.now()}`,
    version_label: versionLabel,
    template_name: templateName,
    snapshot_json: snapshot,
    created_at: new Date().toISOString(),
  };
  writeLocalWorkspace(user?.id, {
    ...ws,
    resumeVersions: [version, ...(ws.resumeVersions || [])].slice(0, 8),
  });
  return version;
}

// =============================================================================
// 6. OPPORTUNITIES & APPLICATIONS PIPELINE (Module 6)
// =============================================================================
export async function fetchOpportunitiesCatalog(user) {
  if (useLiveDb(user) || (isSupabaseConfigured && supabase)) {
    const { data, error } = await supabase
      .from('opportunities')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && Array.isArray(data) && data.length > 0) {
      return {
        items: data.map((row) => ({
          id: row.id,
          title: row.title,
          organization: row.organization,
          location: row.location,
          mode: row.mode,
          type: row.type,
          roleCategory: row.role_category,
          experienceLevel: row.experience_level || 'Fresher / Student',
          compensation: row.compensation || 'Not specified',
          skills: Array.isArray(row.skills) ? row.skills : [],
          summary: row.summary,
          eligibility: row.eligibility || 'Check official link for full eligibility.',
          applyUrl: row.apply_url,
          sourceUrl: row.source_url,
          sourceName: row.source_name || 'Verified Source',
          isVerified: Boolean(row.is_verified),
          verifiedAt: row.verified_at,
          deadline: row.deadline,
          isSample: false,
        })),
        source: 'database',
      };
    }
  }

  const ws = readLocalWorkspace(user?.id);
  const custom = (ws.customOpportunities || []).map((o) => ({ ...o, isSample: false }));
  return {
    items: [...custom, ...SAMPLE_OPPORTUNITIES],
    source: custom.length > 0 ? 'mixed' : 'sample',
  };
}

export async function addOpportunityRecord(user, item) {
  if (useLiveDb(user)) {
    const { data, error } = await supabase
      .from('opportunities')
      .insert({
        title: item.title,
        organization: item.organization,
        location: item.location,
        mode: item.mode || 'Remote',
        type: item.type || 'Internship',
        role_category: item.roleCategory || 'Software Engineering',
        experience_level: item.experienceLevel || 'Fresher / Student',
        compensation: item.compensation || null,
        skills: item.skills || [],
        summary: item.summary,
        eligibility: item.eligibility || null,
        apply_url: item.applyUrl,
        source_url: item.sourceUrl || item.applyUrl,
        source_name: item.sourceName || 'Admin Added',
        is_verified: Boolean(item.isVerified),
        verified_by: item.isVerified ? user.id : null,
        verified_at: item.isVerified ? new Date().toISOString() : null,
        deadline: item.deadline || null,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const ws = readLocalWorkspace(user?.id);
  const newItem = {
    id: `custom-opp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    title: item.title,
    organization: item.organization,
    location: item.location,
    mode: item.mode || 'Remote',
    type: item.type || 'Internship',
    roleCategory: item.roleCategory || 'Software Engineering',
    experienceLevel: item.experienceLevel || 'Fresher / Student',
    compensation: item.compensation || 'Not specified',
    skills: Array.isArray(item.skills) ? item.skills : [],
    summary: item.summary,
    eligibility: item.eligibility || 'See official listing for details.',
    applyUrl: item.applyUrl,
    sourceUrl: item.sourceUrl || item.applyUrl,
    sourceName: item.sourceName || 'Founder / Admin Added',
    isVerified: Boolean(item.isVerified),
    verifiedAt: item.isVerified ? new Date().toISOString() : null,
    deadline: item.deadline || null,
    isSample: false,
  };
  writeLocalWorkspace(user?.id, {
    ...ws,
    customOpportunities: [newItem, ...(ws.customOpportunities || [])],
    activities: appendLocalActivity(ws, `Added opportunity: ${item.title}`, 'Opportunities'),
  });
  return newItem;
}

export async function fetchApplications(user) {
  if (useLiveDb(user)) {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return readLocalWorkspace(user?.id).applications || [];
}

export async function upsertApplication(user, appItem) {
  if (useLiveDb(user)) {
    if (appItem.id && !String(appItem.id).startsWith('app-')) {
      const { data, error } = await supabase
        .from('applications')
        .update({
          status: appItem.status,
          notes: appItem.notes || null,
          deadline: appItem.deadline || null,
          applied_at:
            appItem.status === 'Applied' && !appItem.applied_at
              ? new Date().toISOString()
              : appItem.applied_at || null,
        })
        .eq('id', appItem.id)
        .eq('user_id', user.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const { data, error } = await supabase
      .from('applications')
      .insert({
        user_id: user.id,
        opportunity_id: appItem.opportunity_id || null,
        title: appItem.title,
        company: appItem.company,
        apply_url: appItem.apply_url || null,
        deadline: appItem.deadline || null,
        status: appItem.status || 'Interested',
        notes: appItem.notes || null,
        applied_at: appItem.status === 'Applied' ? new Date().toISOString() : null,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const ws = readLocalWorkspace(user?.id);
  const existing = ws.applications || [];
  const idx = appItem.id ? existing.findIndex((a) => a.id === appItem.id) : -1;
  const record = {
    id: idx >= 0 ? appItem.id : `app-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    opportunity_id: appItem.opportunity_id || null,
    title: appItem.title,
    company: appItem.company,
    apply_url: appItem.apply_url || '',
    deadline: appItem.deadline || '',
    status: appItem.status || 'Interested',
    notes: appItem.notes || '',
    applied_at:
      appItem.status === 'Applied'
        ? appItem.applied_at || new Date().toISOString()
        : appItem.applied_at || null,
    updated_at: new Date().toISOString(),
  };

  const nextApps = [...existing];
  if (idx >= 0) nextApps[idx] = record;
  else nextApps.unshift(record);

  writeLocalWorkspace(user?.id, {
    ...ws,
    applications: nextApps,
    activities: appendLocalActivity(
      ws,
      `${idx >= 0 ? 'Updated' : 'Tracked'} application: ${record.title} (${record.status})`,
      'Applications'
    ),
  });
  return record;
}

export async function deleteApplication(user, appId) {
  if (useLiveDb(user)) {
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', appId)
      .eq('user_id', user.id);
    if (error) throw error;
    return;
  }
  const ws = readLocalWorkspace(user?.id);
  writeLocalWorkspace(user?.id, {
    ...ws,
    applications: (ws.applications || []).filter((a) => a.id !== appId),
  });
}

// =============================================================================
// 7. RECENT ACTIVITIES & FULL EXPORT
// =============================================================================
export async function fetchRecentActivities(user) {
  if (useLiveDb(user)) {
    // Synthesize recent activity from live tables
    const [tasks, apps, assessments] = await Promise.all([
      fetchLearningTasks(user),
      fetchApplications(user),
      fetchSkillAssessments(user),
    ]);
    const list = [
      ...apps.slice(0, 4).map((a) => ({
        id: `a-${a.id}`,
        text: `Application: ${a.title} at ${a.company} (${a.status})`,
        category: 'Applications',
        createdAt: a.updated_at || a.created_at,
      })),
      ...assessments.slice(0, 3).map((s) => ({
        id: `s-${s.id}`,
        text: `Skill readiness for ${s.target_role}: ${s.readiness_score}%`,
        category: 'Skill Gap',
        createdAt: s.created_at,
      })),
      ...tasks.slice(0, 3).map((t) => ({
        id: `t-${t.id}`,
        text: `${t.is_completed ? 'Completed' : 'Planned'} task: ${t.title}`,
        category: 'Roadmap',
        createdAt: t.created_at,
      })),
    ];
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8);
  }
  return readLocalWorkspace(user?.id).activities || [];
}

export function exportAllLocalStudentData(user, profile) {
  const ws = readLocalWorkspace(user?.id);
  return {
    exportedAt: new Date().toISOString(),
    profile,
    workspace: ws,
  };
}
