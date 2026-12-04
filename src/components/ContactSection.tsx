'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Copy,
  Check,
  ArrowUpRight,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon, WhatsappIcon } from './SocialIcons';
import { Profile } from '@/lib/neon/db';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import { useToast } from './Toast';

interface ContactSectionProps {
  profile: Profile;
}

const TOPICS = [
  'Entry-Level SWE / AI-ML Role',
  'Software / ML Internship',
  'Project Collaboration',
  'General Inquiry',
];

function formatWhatsAppUrl(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '') || '916384957740';
  const text = encodeURIComponent('Hi Saran, I visited your portfolio and would like to connect.');
  return `https://wa.me/${digits}?text=${text}`;
}

export default function ContactSection({ profile }: ContactSectionProps) {
  const { toast } = useToast();
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const githubUrl = sanitizeExternalUrl(profile.github_url) || 'https://github.com/technosaran';
  const linkedinUrl =
    sanitizeExternalUrl(profile.linkedin_url) || 'https://linkedin.com/in/saran-r-b2b1a5275';
  const whatsappUrl = formatWhatsAppUrl(profile.phone);

  const copyDetail = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      toast(`${type} copied to clipboard`, 'success');
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      toast(`Failed to copy ${type}`, 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus(null);

    const trimmedName = senderName.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      const msg = 'Please enter your name (at least 2 characters).';
      setSubmitStatus({ type: 'error', text: msg });
      toast(msg, 'error');
      return;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      const msg = 'Please enter a valid email address.';
      setSubmitStatus({ type: 'error', text: msg });
      toast(msg, 'error');
      return;
    }

    if (trimmedMessage.length < 5) {
      const msg = 'Please write a message (at least 5 characters).';
      setSubmitStatus({ type: 'error', text: msg });
      toast(msg, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail || null,
          topic,
          message: trimmedMessage,
          company_website: honeypot,
        }),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        const successText = data.message || 'Message received. Saran will get back to you soon.';
        setSubmitStatus({ type: 'success', text: successText });
        toast(successText, 'success');
        setSenderName('');
        setSenderEmail('');
        setMessage('');
      } else {
        const errText =
          data?.error || 'Could not send message right now. Please try direct email.';
        setSubmitStatus({ type: 'error', text: errText });
        toast(errText, 'error');
      }
    } catch {
      const errText = 'Network error sending message. Please use direct email.';
      setSubmitStatus({ type: 'error', text: errText });
      toast(errText, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEmailClient = () => {
    if (!message.trim()) {
      setSubmitStatus({ type: 'error', text: 'Please write a message before opening your email client.' });
      toast('Please write a message first', 'error');
      return;
    }

    const subject = encodeURIComponent(`[${topic}] from ${senderName.trim() || 'Portfolio Visitor'}`);
    const body = encodeURIComponent(
      `Hello Saran,\n\n${message.trim()}\n\nFrom: ${senderName.trim() || 'Visitor'}\nContact: ${
        senderEmail.trim() || 'N/A'
      }`
    );

    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    toast('Opening email client', 'info');
  };

  const handleCopyMessage = async () => {
    if (!message.trim()) {
      setSubmitStatus({ type: 'error', text: 'Please write a message first before copying.' });
      toast('Please write a message first', 'error');
      return;
    }

    const fullText = `To: ${profile.email}\nSubject: [${topic}] from ${
      senderName.trim() || 'Portfolio Visitor'
    }\n\nHello Saran,\n\n${message.trim()}\n\nFrom: ${senderName.trim() || 'Visitor'}\nContact: ${
      senderEmail.trim() || 'N/A'
    }`;

    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedMsg(true);
      toast('Message drafted and copied to clipboard', 'success');
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      toast('Failed to copy message', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Direct Details */}
      <div className="lg:col-span-5 space-y-5">
        <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
          Hiring for software engineering or AI/ML internships, 2027 graduate roles, or want to collaborate on a build? Drop a note here or reach out directly.
        </p>

        <div className="space-y-3 text-sm">
          <div className="rounded-xl border border-[#20273d] bg-[#0e111b] p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 shrink-0">
                <Mail className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-mono text-zinc-400 block">Email</span>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-zinc-100 hover:text-cyan-300 transition-colors truncate block font-medium"
                >
                  {profile.email}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyDetail(profile.email, 'Email')}
              aria-label="Copy email address"
              className="p-2 rounded-lg border border-[#22293e] bg-[#090b12] text-zinc-400 hover:text-cyan-300 hover:border-cyan-500/40 cursor-pointer shrink-0 transition-colors"
              title="Copy email"
            >
              {copiedType === 'Email' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <div className="rounded-xl border border-[#20273d] bg-[#0e111b] p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 shrink-0">
                <Phone className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-mono text-zinc-400 block">Phone</span>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                  className="text-zinc-100 hover:text-emerald-300 transition-colors truncate block font-medium"
                >
                  {profile.phone}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyDetail(profile.phone, 'Phone')}
              aria-label="Copy phone number"
              className="p-2 rounded-lg border border-[#22293e] bg-[#090b12] text-zinc-400 hover:text-emerald-300 hover:border-emerald-500/40 cursor-pointer shrink-0 transition-colors"
              title="Copy phone"
            >
              {copiedType === 'Phone' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <div className="rounded-xl border border-[#20273d] bg-[#0e111b] p-3.5 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-300 shrink-0">
              <MapPin className="h-4 w-4" />
            </span>
            <div>
              <span className="text-[11px] font-mono text-zinc-400 block">Location</span>
              <span className="text-zinc-100 font-medium">{profile.location} (IST · UTC+5:30)</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232b42] bg-[#0e111b] hover:border-cyan-400/50 hover:text-cyan-300 px-3 py-2 text-zinc-200 transition-colors"
          >
            <GithubIcon className="h-4 w-4 shrink-0" />
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232b42] bg-[#0e111b] hover:border-sky-400/50 hover:text-sky-300 px-3 py-2 text-zinc-200 transition-colors"
          >
            <LinkedinIcon className="h-4 w-4 shrink-0" />
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232b42] bg-[#0e111b] hover:border-emerald-400/50 hover:text-emerald-300 px-3 py-2 text-zinc-200 transition-colors"
          >
            <WhatsappIcon className="h-4 w-4 shrink-0" />
            <span>WhatsApp</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Contact Form */}
      <div className="lg:col-span-7">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="relative overflow-hidden rounded-2xl border border-[#20273d] bg-[#0d101a] card-bevel p-5 sm:p-6 space-y-5"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-rose-400 via-sky-400 to-cyan-400"
          />

          {submitStatus && (
            <div
              role={submitStatus.type === 'error' ? 'alert' : 'status'}
              className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2.5 ${
                submitStatus.type === 'success'
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
              }`}
            >
              {submitStatus.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <span>{submitStatus.text}</span>
            </div>
          )}

          {/* Honeypot */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="contact-company-website">Company Website</label>
            <input
              id="contact-company-website"
              type="text"
              name="company_website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="text-xs font-medium text-zinc-300 block">
                Your Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="contact-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your full name"
                className="w-full min-h-[42px] rounded-xl border border-[#242c44] bg-[#080a11] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400/70 focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="text-xs font-medium text-zinc-300 block">
                Your Email
              </label>
              <input
                id="contact-email"
                type="email"
                maxLength={254}
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full min-h-[42px] rounded-xl border border-[#242c44] bg-[#080a11] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400/70 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-zinc-300 block">
              What&apos;s this about?
            </span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Contact topic">
              {TOPICS.map((t, idx) => {
                const selected = topic === t;
                return (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTopic(t)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        const next = TOPICS[(idx + 1) % TOPICS.length];
                        setTopic(next);
                        const nextBtn = e.currentTarget.parentElement?.children[(idx + 1) % TOPICS.length] as HTMLElement | undefined;
                        nextBtn?.focus();
                      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        const prevIdx = (idx - 1 + TOPICS.length) % TOPICS.length;
                        setTopic(TOPICS[prevIdx]);
                        const prevBtn = e.currentTarget.parentElement?.children[prevIdx] as HTMLElement | undefined;
                        prevBtn?.focus();
                      }
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      selected
                        ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200 shadow-sm'
                        : 'border-[#232a40] bg-[#090b12] text-zinc-400 hover:text-zinc-200 hover:border-zinc-600'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="contact-message" className="text-xs font-medium text-zinc-300 block">
                Message <span className="text-rose-400">*</span>
              </label>
              <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                {message.length}/1000
              </span>
            </div>
            <textarea
              id="contact-message"
              rows={4}
              required
              minLength={5}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share role details, project idea, or timeline..."
              className="w-full rounded-xl border border-[#242c44] bg-[#080a11] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400/70 focus:outline-none resize-none transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 hover:brightness-110 text-zinc-950 px-5 py-2 text-xs font-semibold shadow-[0_8px_22px_-6px_rgba(34,211,238,0.45)] transition-all cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Message</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleOpenEmailClient}
                className="flex-1 sm:flex-initial min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#242c44] bg-[#090b12] hover:border-sky-400/50 hover:text-sky-200 px-3.5 py-2 text-xs text-zinc-300 transition-colors cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Email App</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="flex-1 sm:flex-initial min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#242c44] bg-[#090b12] hover:border-cyan-400/50 hover:text-cyan-200 px-3.5 py-2 text-xs text-zinc-300 transition-colors cursor-pointer"
              >
                {copiedMsg ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="text-xs text-zinc-500 pt-1">
            Messages are saved directly so Saran can follow up.{' '}
            <Link
              href="/privacy"
              className="text-zinc-400 underline decoration-zinc-700 underline-offset-4 hover:text-cyan-300"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      </div>
    </div>
  );
}
