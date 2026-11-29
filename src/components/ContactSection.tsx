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
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import { Profile } from '@/lib/neon/db';
import { sanitizeExternalUrl } from '@/lib/security/sanitize';
import { useToast } from './Toast';

interface ContactSectionProps {
  profile: Profile;
}

const TOPICS = [
  'Full-Time Engineering (2026/2027)',
  'AI/ML Internship',
  'Technical Collaboration',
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

  // Form State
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
        const successText = data.message || 'Message received! Saran will get back to you soon.';
        setSubmitStatus({ type: 'success', text: successText });
        toast(successText, 'success');
        setSenderName('');
        setSenderEmail('');
        setMessage('');
      } else {
        const errText =
          data?.error || 'Could not send message right now. Please try email or WhatsApp.';
        setSubmitStatus({ type: 'error', text: errText });
        toast(errText, 'error');
      }
    } catch {
      const errText = 'Network error sending message. Please use direct email or WhatsApp.';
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Direct Channels & Info (5 cols) */}
      <div className="lg:col-span-5 space-y-5">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-zinc-100">Direct Channels</h3>
          <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
            Seeking AI/ML engineering, cloud infrastructure, and full-stack roles for 2026/2027. Reach out directly or send a message using the form.
          </p>
        </div>

        {/* Contact Details List */}
        <div className="space-y-3 text-xs font-mono">
          <div className="rounded-xl border border-[#1f2432] bg-[#0f1118] card-bevel p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] text-zinc-400 uppercase">Email Address</div>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-zinc-200 hover:text-emerald-300 transition-colors mt-0.5 block truncate"
                >
                  {profile.email}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyDetail(profile.email, 'Email')}
              aria-label="Copy email address"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-colors cursor-pointer shrink-0"
              title="Copy email"
            >
              {copiedType === 'Email' ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="rounded-xl border border-[#1f2432] bg-[#0f1118] card-bevel p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Phone className="h-4 w-4 text-zinc-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] text-zinc-400 uppercase">Phone</div>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                  className="text-zinc-200 hover:text-white transition-colors mt-0.5 block truncate"
                >
                  {profile.phone}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyDetail(profile.phone, 'Phone')}
              aria-label="Copy phone number"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-colors cursor-pointer shrink-0"
              title="Copy phone"
            >
              {copiedType === 'Phone' ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] hover:bg-emerald-500/[0.13] hover:border-emerald-400/50 p-4 flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <MessageSquare className="h-4 w-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] text-emerald-300/90 uppercase">WhatsApp</div>
                <div className="text-zinc-100 mt-0.5 truncate">Message on WhatsApp</div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-emerald-400 shrink-0" />
          </a>

          <div className="rounded-xl border border-[#1f2432] bg-[#0f1118] card-bevel p-4 flex items-center gap-3">
            <MapPin className="h-4 w-4 text-zinc-400 shrink-0" />
            <div>
              <div className="text-[10px] text-zinc-400 uppercase">Location</div>
              <div className="text-zinc-200 mt-0.5">{profile.location} · IST (UTC+5:30)</div>
            </div>
          </div>
        </div>

        {/* Profiles */}
        <div className="pt-1 flex items-center gap-3">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[44px] p-3 rounded-xl border border-[#1f2432] bg-[#0f1118] card-bevel hover:border-[#2e364d] flex items-center justify-between text-xs text-zinc-300 hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2">
              <GithubIcon className="h-4 w-4 text-zinc-400" />
              <span>GitHub</span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
          </a>

          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[44px] p-3 rounded-xl border border-[#1f2432] bg-[#0f1118] card-bevel hover:border-[#2e364d] flex items-center justify-between text-xs text-zinc-300 hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2">
              <LinkedinIcon className="h-4 w-4 text-zinc-400" />
              <span>LinkedIn</span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
          </a>
        </div>
      </div>

      {/* Right Column: Direct Contact Form (7 cols) */}
      <div className="lg:col-span-7">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-[#1f2432] bg-[#0f1118] card-bevel p-5 sm:p-6 space-y-4"
        >
          {submitStatus && (
            <div
              role={submitStatus.type === 'error' ? 'alert' : 'status'}
              className={`rounded-xl border px-3.5 py-3 text-xs flex items-start gap-2.5 ${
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

          {/* Honeypot anti-spam field */}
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
              <label htmlFor="contact-name" className="text-[11px] font-mono text-zinc-300 block">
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
                className="w-full min-h-[40px] rounded-lg border border-[#1b1f2b] bg-[#12151e] px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-emerald-500/70"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="text-[11px] font-mono text-zinc-300 block">
                Your Email
              </label>
              <input
                id="contact-email"
                type="email"
                maxLength={254}
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full min-h-[40px] rounded-lg border border-[#1b1f2b] bg-[#12151e] px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-emerald-500/70"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-topic" className="text-[11px] font-mono text-zinc-300 block">
              Subject / Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full min-h-[40px] rounded-lg border border-[#1b1f2b] bg-[#12151e] px-3 py-2 text-xs text-zinc-200 focus:border-emerald-500/70 cursor-pointer"
            >
              {TOPICS.map((t) => (
                <option key={t} value={t} className="bg-zinc-900 text-zinc-200">
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="text-[11px] font-mono text-zinc-300 block">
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
              className="w-full rounded-lg border border-[#1b1f2b] bg-[#12151e] px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-emerald-500/70 resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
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

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleOpenEmailClient}
                className="flex-1 sm:flex-initial min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#222838] bg-[#12151e] hover:bg-[#181c28] px-3.5 py-2.5 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5 text-emerald-400" />
                <span>Email App</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="flex-1 sm:flex-initial min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#222838] bg-[#12151e] hover:bg-[#181c28] px-3.5 py-2.5 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer"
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

          <p className="text-[11px] text-zinc-400 pt-1">
            Messages are saved securely so Saran can follow up directly. See the{' '}
            <Link
              href="/privacy"
              className="text-emerald-400 underline decoration-emerald-500/40 underline-offset-4 hover:text-emerald-300"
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