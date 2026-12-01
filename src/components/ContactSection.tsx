'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start border-t border-[#1e222d] pt-7">
      {/* Direct Details */}
      <div className="lg:col-span-5 space-y-6">
        <p className="text-sm text-zinc-300 leading-relaxed">
          If you are hiring for internships or 2027 entry-level software engineering or AI/ML roles, feel free to reach out directly or send a note here.
        </p>

        <dl className="space-y-4 text-sm">
          <div>
            <dt className="text-xs text-zinc-500">Email</dt>
            <dd className="mt-0.5 flex items-center justify-between gap-2">
              <a
                href={`mailto:${profile.email}`}
                className="text-zinc-200 hover:text-emerald-400 transition-colors truncate"
              >
                {profile.email}
              </a>
              <button
                type="button"
                onClick={() => copyDetail(profile.email, 'Email')}
                aria-label="Copy email address"
                className="p-1.5 text-zinc-500 hover:text-zinc-200 cursor-pointer shrink-0"
                title="Copy email"
              >
                {copiedType === 'Email' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </dd>
          </div>

          <div>
            <dt className="text-xs text-zinc-500">Phone</dt>
            <dd className="mt-0.5 flex items-center justify-between gap-2">
              <a
                href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                className="text-zinc-200 hover:text-white transition-colors truncate"
              >
                {profile.phone}
              </a>
              <button
                type="button"
                onClick={() => copyDetail(profile.phone, 'Phone')}
                aria-label="Copy phone number"
                className="p-1.5 text-zinc-500 hover:text-zinc-200 cursor-pointer shrink-0"
                title="Copy phone"
              >
                {copiedType === 'Phone' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </dd>
          </div>

          <div>
            <dt className="text-xs text-zinc-500">Location</dt>
            <dd className="mt-0.5 text-zinc-200">{profile.location} (IST · UTC+5:30)</dd>
          </div>

          <div>
            <dt className="text-xs text-zinc-500">Links</dt>
            <dd className="mt-1.5 flex flex-wrap items-center gap-4 text-sm">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white underline decoration-zinc-700 underline-offset-4 transition-colors"
              >
                <GithubIcon className="h-4 w-4 shrink-0" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-sky-400 underline decoration-zinc-700 underline-offset-4 transition-colors"
              >
                <LinkedinIcon className="h-4 w-4 shrink-0" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-emerald-400 underline decoration-zinc-700 underline-offset-4 transition-colors"
              >
                <WhatsappIcon className="h-4 w-4 shrink-0" />
                <span>WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </dd>
          </div>
        </dl>
      </div>

      {/* Contact Form */}
      <div className="lg:col-span-7">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-lg border border-[#1e222d] bg-[#0f1117] p-5 sm:p-6 space-y-4"
        >
          {submitStatus && (
            <div
              role={submitStatus.type === 'error' ? 'alert' : 'status'}
              className={`rounded-md border px-3.5 py-2.5 text-xs flex items-start gap-2.5 ${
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
              <label htmlFor="contact-name" className="text-xs text-zinc-300 block">
                Your Name <span className="text-emerald-400">*</span>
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
                className="w-full min-h-[40px] rounded-md border border-[#242936] bg-[#0b0c10] px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/70"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="text-xs text-zinc-300 block">
                Your Email
              </label>
              <input
                id="contact-email"
                type="email"
                maxLength={254}
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full min-h-[40px] rounded-md border border-[#242936] bg-[#0b0c10] px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/70"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-topic" className="text-xs text-zinc-300 block">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full min-h-[40px] rounded-md border border-[#242936] bg-[#0b0c10] px-3 py-2 text-sm text-zinc-200 focus:border-emerald-500/70 cursor-pointer"
            >
              {TOPICS.map((t) => (
                <option key={t} value={t} className="bg-zinc-900 text-zinc-200">
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="text-xs text-zinc-300 block">
              Message <span className="text-emerald-400">*</span>
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              minLength={5}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share role details, project scope, or timeline..."
              className="w-full rounded-md border border-[#242936] bg-[#0b0c10] px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/70 resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto min-h-[40px] inline-flex items-center justify-center gap-2 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 px-4 py-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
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
                className="flex-1 sm:flex-initial min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-md border border-[#242936] bg-[#0b0c10] hover:border-zinc-500 px-3 py-2 text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Email App</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="flex-1 sm:flex-initial min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-md border border-[#242936] bg-[#0b0c10] hover:border-zinc-500 px-3 py-2 text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer"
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
              className="text-zinc-400 underline decoration-zinc-700 underline-offset-4 hover:text-emerald-400"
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
