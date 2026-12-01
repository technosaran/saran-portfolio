'use client';

import { useState, useEffect, useCallback } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#home', id: 'home', dotClass: 'bg-cyan-400' },
  { label: 'About', href: '#about', id: 'about', dotClass: 'bg-indigo-400' },
  { label: 'Projects', href: '#projects', id: 'projects', dotClass: 'bg-emerald-400' },
  { label: 'Skills', href: '#skills', id: 'skills', dotClass: 'bg-sky-400' },
  { label: 'Experience', href: '#experience', id: 'experience', dotClass: 'bg-amber-400' },
  { label: 'Certifications', href: '#certifications', id: 'certifications', dotClass: 'bg-violet-400' },
  { label: 'Activity', href: '#activity', id: 'activity', dotClass: 'bg-orange-400' },
  { label: 'Contact', href: '#contact', id: 'contact', dotClass: 'bg-rose-400' },
] as const;

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const toggleMobileMenu = useCallback((open: boolean) => {
    setMobileMenuOpen(open);
    if (open) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
  }, []);

  useEffect(() => {
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggleMobileMenu(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleMobileMenu]);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      if (y < 80) {
        setActiveSection('home');
        return;
      }

      const docHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + y >= docHeight - 80) {
        setActiveSection('contact');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    NAV_LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(id);
          }
        },
        {
          rootMargin: '-20% 0px -70% 0px',
          threshold: 0,
        }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-50 w-full border-b border-[#1c2233] bg-[#08090f]/85 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
        <a
          href="#home"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400/20 via-indigo-500/20 to-emerald-400/20 border border-cyan-400/35 text-xs font-mono font-bold text-cyan-200 group-hover:border-cyan-300/70 transition-colors"
          >
            SR
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-zinc-100 group-hover:text-white transition-colors">
            Saran R
          </span>
        </a>

        {/* Centered Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 rounded-full border border-[#1f263a] bg-[#0e111b]/90 px-2 py-1 text-[13px] font-medium text-zinc-400"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'true' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#171d2e] text-white shadow-sm ring-1 ring-white/10'
                    : 'hover:text-zinc-100 hover:bg-white/[0.03]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${link.dotClass}`}
                  />
                )}
                <span>{link.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-3.5 py-1.5 text-xs font-medium text-emerald-300 transition-colors"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
            <span>Available</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => toggleMobileMenu(!mobileMenuOpen)}
          className="md:hidden text-zinc-300 hover:text-white p-2 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer rounded-lg border border-[#252d42] bg-[#101420] transition-colors"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 top-16 z-40 bg-black/65 backdrop-blur-xs"
            onClick={() => toggleMobileMenu(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="md:hidden relative z-50 border-b border-[#1c2233] px-5 py-3 bg-[#090b12] max-h-[calc(100dvh-4rem)] overflow-y-auto"
          >
            <div className="flex flex-col divide-y divide-[#171c2b]">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => toggleMobileMenu(false)}
                  className={`min-h-[44px] flex items-center gap-2.5 text-sm transition-colors ${
                    activeSection === link.id
                      ? 'text-cyan-300 font-medium'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      activeSection === link.id ? link.dotClass : 'bg-zinc-600'
                    }`}
                  />
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
