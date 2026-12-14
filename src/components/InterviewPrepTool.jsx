import { useState } from 'react';
import { MessageSquareCode, Lightbulb, Sparkles, Loader2, ChevronRight } from 'lucide-react';
import Button from './Button';
import {
  evaluateInterviewAnswer,
  getInterviewQuestionsForRole,
} from '../services/aiService';
import { useToast } from '../context/ToastContext';

const ROLES = ['Frontend Developer', 'Data Analyst', 'Backend Engineer'];

export default function InterviewPrepTool({ defaultRole = 'Frontend Developer' }) {
  const [role, setRole] = useState(
    ROLES.includes(defaultRole) ? defaultRole : 'Frontend Developer'
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [showHints, setShowHints] = useState(false);
  const [answer, setAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState(null);
  const { showToast } = useToast();

  const questions = getInterviewQuestionsForRole(role);
  const currentQuestion = questions[questionIndex] || questions[0];

  function handleRoleChange(newRole) {
    setRole(newRole);
    setQuestionIndex(0);
    setAnswer('');
    setResult(null);
    setShowHints(false);
  }

  function handleNextQuestion() {
    setQuestionIndex((prev) => (prev + 1) % questions.length);
    setAnswer('');
    setResult(null);
    setShowHints(false);
  }

  async function handleEvaluate(e) {
    e.preventDefault();
    if (answer.trim().length < 10) {
      showToast({
        type: 'error',
        title: 'Answer too short',
        message: 'Write at least a couple of sentences before requesting feedback.',
      });
      return;
    }

    setEvaluating(true);
    try {
      const feedback = await evaluateInterviewAnswer({
        role,
        question: currentQuestion.question,
        answer,
      });
      setResult(feedback);
    } catch {
      showToast({
        type: 'error',
        title: 'Could not evaluate answer',
        message: 'Please try again.',
      });
    } finally {
      setEvaluating(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <MessageSquareCode className="h-5 w-5 text-electric-600" />
            <h2 className="font-display text-lg font-bold text-navy-900">
              AI Interview Preparation
            </h2>
          </div>

          <select
            aria-label="Select interview role"
            value={role}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 focus:border-electric-600 focus:outline-none"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Question Box */}
        <div className="mt-5 rounded-xl border border-navy-800/15 bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-electric-50 px-2.5 py-0.5 text-[11px] font-semibold text-electric-700">
              {currentQuestion.type} · Q{questionIndex + 1} of {questions.length}
            </span>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
            >
              Next question
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-3 font-display text-base font-bold text-navy-900">
            {currentQuestion.question}
          </p>

          <button
            type="button"
            onClick={() => setShowHints((prev) => !prev)}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900 cursor-pointer"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
            {showHints ? 'Hide key points' : 'Show key points to cover'}
          </button>

          {showHints && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
              {currentQuestion.hints.map((hint) => (
                <li key={hint}>{hint}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Answer Form */}
        <form onSubmit={handleEvaluate} className="mt-5 space-y-4">
          <div>
            <label htmlFor="interview-answer" className="block text-xs font-semibold text-navy-900">
              Your Practice Answer
            </label>
            <textarea
              id="interview-answer"
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write your answer clearly as if explaining it to an interviewer..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary" size="md" disabled={evaluating}>
            {evaluating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Evaluating Answer...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Get Feedback
              </>
            )}
          </Button>
        </form>
      </div>

      {/* Feedback Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
        <h3 className="font-display text-lg font-bold text-navy-900">Coaching Feedback</h3>

        {!result ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <p className="text-sm font-semibold text-navy-900">Ready when you are</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Answer the question on the left and click <strong>Get Feedback</strong> to receive
              structure tips and clarity coaching.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl bg-navy-900 p-4 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-electric-400">
                  Clarity Rating
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px]">
                  {result.isDemo ? 'Demo Coach' : 'Gemini AI'}
                </span>
              </div>
              <p className="mt-1 font-display text-2xl font-extrabold">{result.clarityRating}</p>
              <p className="mt-1 text-[11px] text-slate-300">{result.note}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
                Feedback Summary
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{result.feedback}</p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-electric-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-electric-700">
                Pro Tip
              </p>
              <p className="mt-1 text-xs leading-relaxed text-navy-900">{result.nextTip}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
