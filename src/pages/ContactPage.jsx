import { useState } from 'react';
import { Mail, Send, MessageSquare, Globe, CheckCircle2, AlertCircle } from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Button from '../components/Button';
import FaqAccordion from '../components/FaqAccordion';
import { HOME_FAQS } from '../assets/sampleData';
import { isValidEmail, sanitizeText } from '../utils/validators';
import { useToast } from '../context/ToastContext';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';

export default function ContactPage() {
  const socialLinks = {
    linkedin: import.meta.env.VITE_LINKEDIN_URL,
    github: import.meta.env.VITE_GITHUB_URL,
    x: import.meta.env.VITE_X_URL,
  };
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'Student Support',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanName = sanitizeText(form.name, 100);
    const cleanEmail = sanitizeText(form.email, 120);
    const cleanMessage = sanitizeText(form.message, 1000);

    if (cleanName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (cleanMessage.length < 10) {
      setError('Please write a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      if (isSupabaseConfigured && supabase) {
        const { error: insertError } = await supabase.from('contact_messages').insert({
          name: cleanName,
          email: cleanEmail,
          topic: form.topic,
          message: cleanMessage,
        });
        if (insertError) throw insertError;
      } else {
        const existing = JSON.parse(
          window.localStorage.getItem('campusconnect_contact_messages_v1') || '[]'
        );
        existing.push({
          id: Date.now(),
          name: cleanName,
          email: cleanEmail,
          topic: form.topic,
          message: cleanMessage,
          createdAt: new Date().toISOString(),
        });
        window.localStorage.setItem(
          'campusconnect_contact_messages_v1',
          JSON.stringify(existing)
        );
      }
    } catch (err) {
      setSubmitting(false);
      setError(err?.message || 'Could not send your message. Please try again.');
      return;
    }

    setSubmitting(false);
    setSubmitted(true);
    setForm({ name: '', email: '', topic: 'Student Support', message: '' });
    showToast({
      type: 'success',
      title: isSupabaseConfigured ? 'Message sent' : 'Message recorded (Preview Mode)',
      message: isSupabaseConfigured
        ? 'The CampusConnect AI team will receive your message.'
        : 'This preview stores the message locally until the live database is connected.',
    });
  }

  return (
    <>
      <PageMeta
        title="Contact Us — CampusConnect AI"
        description="Contact CampusConnect AI for student support, campus partnerships, or product feedback."
      />

      <section className="bg-navy-grid border-b border-navy-800 py-14 sm:py-18 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center rounded-full border border-electric-400/30 bg-electric-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-electric-400">
            Contact & Support
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            We’d love to hear from students & partners.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300">
            Have feedback on CampusConnect AI, want to report a bug, or interested in bringing the
            platform to your college campus? Send us a message below.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Info Column */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="font-display text-xl font-bold text-navy-900">Direct Channels</h2>
              <p className="mt-2 text-sm text-slate-600">
                Reach out directly or follow our public startup updates.
              </p>

              <div className="mt-6 space-y-4">
                <a
                  href="mailto:hello@campusconnectai.in"
                  className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-electric-500"
                >
                  <Mail className="mt-0.5 h-5 w-5 text-electric-600" />
                  <div>
                    <p className="text-sm font-semibold text-navy-900">Email Support</p>
                    <p className="text-xs text-slate-600">hello@campusconnectai.in</p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4">
                  <Globe className="mt-0.5 h-5 w-5 text-electric-600" />
                  <div>
                    <p className="text-sm font-semibold text-navy-900">Official Social Links</p>
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs font-semibold text-electric-600">
                      {[
                        ['LinkedIn', 'linkedin'],
                        ['GitHub', 'github'],
                        ['X (Twitter)', 'x'],
                      ].map(([label, key]) =>
                        socialLinks[key] ? (
                          <a
                            key={key}
                            href={socialLinks[key]}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                          >
                            {label}
                          </a>
                        ) : (
                          <span key={key} className="text-slate-400">
                            {label} (coming soon)
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-200 bg-electric-50/70 p-5 text-xs leading-relaxed text-navy-900">
              <p className="font-semibold">Transparent Preview Notice</p>
              <p className="mt-1 text-slate-700">
                This contact form validates your input cleanly and stores test submissions locally
                in your browser until you connect a live email endpoint or Supabase `contact_messages` table.
              </p>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="h-5 w-5 text-electric-600" />
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Send a Message
                </h2>
              </div>

              {submitted ? (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-emerald-950">
                        Thank you! Your message was submitted.
                      </h3>
                      <p className="mt-1 text-sm text-emerald-800">
                        In this preview build, your message was saved locally for verification.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => setSubmitted(false)}
                      >
                        Send another message
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-sm font-semibold text-navy-900">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={form.name}
                        onChange={handleChange}
                        placeholder="e.g., Priya Verma"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-sm font-semibold text-navy-900">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@college.edu"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block text-sm font-semibold text-navy-900">
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      name="topic"
                      value={form.topic}
                      onChange={handleChange}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                    >
                      <option>Student Support</option>
                      <option>Feature Feedback</option>
                      <option>College / Placement Cell Partnership</option>
                      <option>Employer Verification Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-sm font-semibold text-navy-900">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      value={form.message}
                      onChange={handleChange}
                      placeholder="How can we help you?"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                    />
                  </div>

                  <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                    {submitting ? 'Sending...' : 'Send Message'}
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-8">
            <FaqAccordion items={HOME_FAQS} />
          </div>
        </div>
      </section>
    </>
  );
}
