'use client';

import { useState, useEffect, useCallback } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'Certifications', href: '#certifications', id: 'certifications' },
  { label: 'Activity', href: '#activity', id: 'activity' },
  { label: 'Contact', href: '#contact', id: 'contact' },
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
    <header className="fixed top-0 inset-x-0 z-50 w-full border-b border-[#1e222d] bg-[#0b0c10]/95 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 h-16 flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between gap-4">
        <a
          href="#home"
          className="justify-self-start text-[15px] font-semibold tracking-tight text-zinc-100 hover:text-white transition-colors"
        >
          Saran R
        </a>

        {/* Centered Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex justify-self-center items-center md:gap-4 lg:gap-7 md:text-[13px] lg:text-[15px] font-medium text-zinc-400"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'true' : undefined}
                className={`py-1.5 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-zinc-100 underline decoration-emerald-400/70 underline-offset-8'
                    : 'hover:text-zinc-100'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden md:block" aria-hidden="true" />

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => toggleMobileMenu(!mobileMenuOpen)}
          className="md:hidden text-zinc-300 hover:text-white p-2 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer rounded-md border border-[#252a37] bg-[#111319] transition-colors"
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
            className="md:hidden fixed inset-0 top-16 z-40 bg-black/60"
            onClick={() => toggleMobileMenu(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="md:hidden relative z-50 border-b border-[#1e222d] px-5 py-3 bg-[#0b0c10] max-h-[calc(100dvh-4rem)] overflow-y-auto"
          >
            <div className="flex flex-col divide-y divide-[#1a1e28]">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => toggleMobileMenu(false)}
                  className={`min-h-[44px] flex items-center text-sm transition-colors ${
                    activeSection === link.id
                      ? 'text-emerald-400 font-medium'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
