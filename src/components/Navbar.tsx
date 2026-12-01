'use client';

import { useState, useEffect, useCallback } from 'react';
import { Menu, X } from 'lucide-react';
import { Profile } from '@/lib/neon/db';

interface NavbarProps {
  profile?: Profile;
  onOpenCommandMenu?: () => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Activity', href: '#activity', id: 'activity' },
  { label: 'Certifications', href: '#certifications', id: 'certifications' },
  { label: 'Contact', href: '#contact', id: 'contact' },
] as const;

export default function Navbar({}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  // Lock body scroll when mobile menu is open
  const toggleMobileMenu = useCallback((open: boolean) => {
    setMobileMenuOpen(open);
    if (open) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
  }, []);

  // Clean up body lock on unmount
  useEffect(() => {
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, []);

  // Listen for Escape to close mobile menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggleMobileMenu(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleMobileMenu]);

  // Detect scroll offset and top/bottom edge active section fallback
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);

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

  // Scroll spy: observe which section is in view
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
          rootMargin: '-22% 0px -68% 0px',
          threshold: 0,
        }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <header className="sticky top-2 sm:top-3 z-50 w-full px-3 sm:px-6 transition-all duration-200">
      <div
        className={`mx-auto w-full lg:w-fit max-w-6xl rounded-2xl border transition-all duration-300 card-bevel ${
          scrolled
            ? 'border-[#272f44] bg-[#090b12]/90 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.75)] backdrop-blur-xl'
            : 'border-[#1b202e] bg-[#0a0c13]/80 backdrop-blur-md'
        }`}
      >
        <div className="relative z-50 flex items-center justify-end lg:justify-center px-3 py-2 lg:p-1.5">
          {/* Desktop Navigation with Scroll Spy */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 text-xs font-medium text-zinc-400"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative px-3 py-1.5 rounded-xl whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? 'text-white bg-[#171c28] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]'
                      : 'hover:text-zinc-200 hover:bg-zinc-800/35'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => toggleMobileMenu(!mobileMenuOpen)}
            className="lg:hidden text-zinc-300 hover:text-white p-2 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer rounded-xl border border-[#1f2432] bg-[#10131d] hover:border-zinc-600 transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>

        {/* Mobile Menu Dropdown with backdrop */}
        {mobileMenuOpen && (
          <>
            {/* Backdrop overlay to dismiss menu on tap outside */}
            <div
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={() => toggleMobileMenu(false)}
              aria-hidden="true"
            />
            <div
              id="mobile-nav-drawer"
              className="lg:hidden relative z-50 border-t border-[#1b1f2b] px-3.5 py-3 bg-[#0b0d14] rounded-b-2xl max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain"
            >
              <div className="grid grid-cols-2 gap-1.5">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={() => toggleMobileMenu(false)}
                    className={`min-h-[44px] flex items-center px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      activeSection === link.id
                        ? 'text-white bg-[#171c28] border border-[#2a3144]'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/30'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
