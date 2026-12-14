import { useEffect, useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Loader2,
  PlusCircle,
  History,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import Button from './Button';
import { askCareerMentor } from '../services/aiService';
import {
  createLearningTask,
  deleteAiConversation,
  fetchAiConversations,
  saveAiConversation,
} from '../services/studentDataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const QUICK_PROMPTS = [
  'Analyze my current skills and tell me what is missing for my target role.',
  'Create a 3-week learning plan with practical projects for my profile.',
  'What job roles and career paths fit my degree and skills?',
  'Which technical & HR interview topics should I prepare first?',
];

export default function AiCareerMentor({ onTasksAdded }) {
  const { user, profile, isSupabaseConfigured } = useAuth();
  const { showToast } = useToast();

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingHistory(true);
      try {
        const list = await fetchAiConversations(user);
        if (!active) return;
        setConversations(list);
        if (list.length > 0) {
          setActiveConvId(list[0].id);
          setMessages(Array.isArray(list[0].messages_json) ? list[0].messages_json : []);
        }
      } catch {
        // Ignore initial history failure
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  async function handleSend(customPrompt) {
    const text = (typeof customPrompt === 'string' ? customPrompt : input).trim();
    if (!text) return;

    setError('');
    const userMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      text,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    if (typeof customPrompt !== 'string') setInput('');
    setSending(true);

    try {
      const response = await askCareerMentor({
        profile,
        history: nextMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        message: text,
      });

      const assistantMessage = {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        text: response.reply,
        isDemo: response.isDemo,
        structured: {
          recommendedRoles: response.recommendedRoles || [],
          missingSkills: response.missingSkills || [],
          weeklyTasks: response.weeklyTasks || [],
          suggestedProjects: response.suggestedProjects || [],
          interviewTopics: response.interviewTopics || [],
        },
        createdAt: new Date().toISOString(),
      };

      const updatedMessages = [...nextMessages, assistantMessage];
      setMessages(updatedMessages);

      const savedConv = await saveAiConversation(user, {
        id: activeConvId,
        title: `${profile?.targetRole || 'Career'} Mentor Session`,
        targetRole: profile?.targetRole || 'Frontend Developer',
        messages: updatedMessages,
      });

      setActiveConvId(savedConv.id);
      setConversations((prev) => {
        const others = prev.filter((c) => c.id !== savedConv.id);
        return [savedConv, ...others];
      });
    } catch (err) {
      setError(err?.message || 'AI Mentor could not respond right now. Please try again.');
    } finally {
      setSending(false);
    }
  }

  async function handleAddTasks(tasks) {
    if (!tasks?.length) return;
    try {
      for (let i = 0; i < tasks.length; i += 1) {
        await createLearningTask(user, {
          title: tasks[i],
          weekNumber: i + 1,
          category: 'AI Mentor Plan',
        });
      }
      showToast({
        type: 'success',
        title: 'Weekly tasks added!',
        message: `${tasks.length} tasks added to your Dashboard learning plan.`,
      });
      if (onTasksAdded) onTasksAdded();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not add tasks',
        message: err?.message || 'Please try again.',
      });
    }
  }

  function startNewChat() {
    setActiveConvId(null);
    setMessages([]);
    setError('');
  }

  function selectConversation(conv) {
    setActiveConvId(conv.id);
    setMessages(Array.isArray(conv.messages_json) ? conv.messages_json : []);
    setError('');
  }

  async function handleDeleteConversation(conversationId) {
    try {
      await deleteAiConversation(user, conversationId);
      const nextConversations = conversations.filter((conversation) => conversation.id !== conversationId);
      setConversations(nextConversations);
      if (activeConvId === conversationId) {
        setActiveConvId(null);
        setMessages([]);
      }
      showToast({
        type: 'success',
        title: 'Conversation deleted',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not delete conversation',
        message: err?.message,
      });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Profile Context & History */}
      <div className="space-y-4 lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-electric-600" />
              <h3 className="font-display text-sm font-bold text-navy-900">
                Mentor Profile Context
              </h3>
            </div>
            <span className="rounded-full bg-electric-50 px-2 py-0.5 text-[10px] font-semibold text-electric-700">
              {isSupabaseConfigured ? 'Gemini Server' : 'Demo Mentor'}
            </span>
          </div>

          <dl className="mt-3 space-y-2 text-xs">
            <div>
              <dt className="text-slate-500">Education</dt>
              <dd className="font-semibold text-navy-900">
                {[profile?.degree, profile?.branch, profile?.currentYear]
                  .filter(Boolean)
                  .join(' · ') || 'Update in My Profile'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Target Role & Level</dt>
              <dd className="font-semibold text-navy-900">
                {profile?.targetRole || 'Not set'} ({profile?.experienceLevel || 'Beginner'})
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Current Skills</dt>
              <dd className="mt-1 flex flex-wrap gap-1">
                {profile?.skills?.length ? (
                  profile.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400">No skills listed yet</span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-slate-500" />
              <h3 className="font-display text-sm font-bold text-navy-900">
                Saved Conversations
              </h3>
            </div>
            <button
              type="button"
              onClick={startNewChat}
              className="text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
            >
              + New Chat
            </button>
          </div>

          {loadingHistory ? (
            <p className="mt-3 text-xs text-slate-500">Loading history...</p>
          ) : conversations.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No previous mentor chats yet. Ask a question to save your first session.
            </p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {conversations.map((conv) => (
                <li key={conv.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => selectConversation(conv)}
                    className={`min-w-0 flex-1 rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                      activeConvId === conv.id
                        ? 'bg-electric-50 font-semibold text-electric-700'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <p className="truncate">{conv.title}</p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {new Date(conv.updated_at || conv.created_at).toLocaleDateString()}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteConversation(conv.id)}
                    aria-label={`Delete ${conv.title}`}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Right: Conversational Mentor */}
      <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-electric-400">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-navy-900">
                AI Career Mentor
              </h2>
              <p className="text-xs text-slate-500">
                Personalized roadmaps, missing skills, weekly tasks, projects & interview guidance
              </p>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="my-4 flex-1 space-y-4 overflow-y-auto max-h-[480px] pr-1">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6">
              <p className="font-display text-sm font-bold text-navy-900">
                Ask your AI Career Mentor anything
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Your mentor automatically uses your degree, branch, current skills, and target role.
                Try a quick prompt below:
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    className="rounded-xl border border-slate-200 bg-white p-3 text-left text-xs font-medium text-navy-900 transition hover:border-electric-500 hover:bg-electric-50/40 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl p-4 text-sm ${
                    msg.role === 'user'
                      ? 'bg-navy-900 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                  {msg.role === 'assistant' && msg.structured && (
                    <div className="mt-4 space-y-3 border-t border-slate-200 pt-3 text-xs">
                      {msg.structured.recommendedRoles?.length > 0 && (
                        <div>
                          <p className="font-bold text-navy-900">Recommended Roles:</p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {msg.structured.recommendedRoles.map((r) => (
                              <span
                                key={r}
                                className="rounded-full bg-electric-50 px-2.5 py-0.5 font-semibold text-electric-700"
                              >
                                {r}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {msg.structured.missingSkills?.length > 0 && (
                        <div>
                          <p className="font-bold text-navy-900">Missing / Priority Skills:</p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {msg.structured.missingSkills.map((sk) => (
                              <span
                                key={sk}
                                className="rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-800 ring-1 ring-amber-200"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {msg.structured.weeklyTasks?.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-navy-900">Suggested Weekly Plan:</p>
                            <button
                              type="button"
                              onClick={() => handleAddTasks(msg.structured.weeklyTasks)}
                              className="inline-flex items-center gap-1 font-semibold text-electric-600 hover:underline cursor-pointer"
                            >
                              <PlusCircle className="h-3.5 w-3.5" />
                              Add to Weekly Tasks
                            </button>
                          </div>
                          <ul className="mt-2 space-y-1">
                            {msg.structured.weeklyTasks.map((t) => (
                              <li key={t} className="flex items-start gap-1.5 text-slate-700">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-600" />
                                <span>{t}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {msg.structured.suggestedProjects?.length > 0 && (
                        <div>
                          <p className="font-bold text-navy-900">Practical Projects:</p>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700">
                            {msg.structured.suggestedProjects.map((p) => (
                              <li key={p}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {msg.structured.interviewTopics?.length > 0 && (
                        <div>
                          <p className="font-bold text-navy-900">Interview Prep Topics:</p>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700">
                            {msg.structured.interviewTopics.map((topic) => (
                              <li key={topic}>{topic}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {msg.isDemo && (
                        <p className="text-[11px] text-slate-500">
                          Demo Mentor response (connect Gemini Edge Function for full LLM chat).
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-electric-600" />
              Analyzing your profile and preparing career guidance...
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 border-t border-slate-100 pt-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${profile?.targetRole || 'your career'}, projects, or weekly study plan...`}
            aria-label="Ask AI Career Mentor"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
          />
          <Button type="submit" variant="primary" size="md" disabled={sending || !input.trim()}>
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">Ask Mentor</span>
            <Send className="h-4 w-4 sm:hidden" />
          </Button>
        </form>
      </div>
    </div>
  );
}
