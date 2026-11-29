# Pre-Launch Security, Performance, UI/UX & Production Readiness Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Harden security, speed, mobile responsiveness, SEO/WhatsApp link previews, legal compliance, and authentic human-crafted UI across the Saran R Next.js 16 portfolio, attach `technosaran.me`, enable Neon snapshot backups, and verify end-to-end in live Chrome desktop/mobile.

**Architecture:** Next.js 16.4.6 App Router (`src/proxy.ts` route protection + strict security headers in `next.config.ts`), PostgreSQL + Drizzle ORM (`guestbook_messages` contact persistence, fail-closed `admin_sessions`), `unstable_cache` + `React.cache` with on-demand `revalidateTag` on admin writes, zero third-party AI/purple/cursor/scroll gimmicks, and strict WCAG/mobile responsive layouts.

**Tech Stack:** Next.js 16.4.6, React 19.3.0, TypeScript 5, Tailwind CSS 4.3.3, Drizzle ORM + `pg`, Zod 4.6.7, Vitest 5.1.0, Vercel CLI, Neon Postgres MCP.

## Global Constraints
- Zero purple, violet, indigo, or fuchsia colors/gradients/glows anywhere in `src/`.
- Zero pill-shaped (`rounded-full`) buttons, CTAs, or status badges (only tiny status indicator dots may be circular).
- Zero em-dashes (`—` / `\u2014`), zero emoji icons, zero `Sparkles` icons, zero cursor-tracking spotlights, zero scroll-hiding animations (`ScrollReveal`) or scroll progress bars.
- Zero `generator` / AI attribution tags, zero placeholder copy (`Jane Doe`, `example.com`), zero stale/hardcoded Hero metrics.
- All admin routes (`/admin`, `/api/admin/*`) protected server-side (via `src/proxy.ts` + DAL `requireAdminAuth`), fail-closed session verification, CSRF Origin checks, scrypt async hashing, no raw `err.message` in 500 responses, and safe URL protocol validation (`http:`/`https:` only).
- Canonical domain default: `process.env.NEXT_PUBLIC_SITE_URL || 'https://technosaran.me'`.
- Verification gate: `npx tsc --noEmit`, `npx eslint . --max-warnings=0`, `npm test`, `npm run build`, and live Chrome desktop + mobile (`375px` & `320px`) + Lighthouse audit.

## Review Focus
1. **Admin login & password change**: Missing `ADMIN_JWT_SECRET`, spoofed `x-forwarded-for`, empty/wrong `currentPassword`, or DB outage during `validateSession` must fail closed (`401`/`500`) without leaking internal details.
2. **SVG endpoints & JSON-LD**: Upstream characters (`<script>`, quotes, XML tags) in GitHub/LeetCode charts or DB fields rendered into JSON-LD must be XML/JSON-escaped and sandboxed (`script-src 'none'`).
3. **Mobile viewports (320px / 375px)**: Opening mobile drawer must preserve scroll position, `Toast` and `CommandMenu` footer and `SkillsNucleus` must not overflow horizontally, and all touch targets must be accessible.
4. **Contact form**: Submissions with `javascript:` strings, oversized messages, missing fields, or tripped honeypot/rate limits must return clean 4xx validation/rate-limit messages without crashing or inserting bad records.
5. **WhatsApp / OG link preview**: `/opengraph-image` must render with Satori-supported CSS only (no CSS `filter: blur()`), return PNG `< 300KB`, and match canonical URL metadata.

---

### Task 1: Auth, Session, Password, CSRF & Rate-Limit Security Hardening
**Files:**
- Modify: `src/lib/security/auth-config.ts`
- Modify: `src/lib/auth/session.ts`
- Modify: `src/lib/auth/password.ts`
- Modify: `src/lib/security/rate-limit.ts`
- Modify: `src/lib/security/guards.ts`
- Create: `src/lib/security/csrf.ts`
- Modify: `src/services/auth.service.ts`
- Modify: `tests/auth-password.test.ts`, `tests/rate-limit.test.ts`
- Create: `tests/security-auth.test.ts`

- [ ] **Step 1:** Update `src/lib/security/auth-config.ts`: remove hardcoded JWT fallback secret (require `ADMIN_JWT_SECRET` >= 32 chars in non-test environments, and allow an explicit test-only ephemeral secret only when `NODE_ENV === 'test'` and `VITEST` is set); shorten `SESSION_DURATION_DAYS` to `7`.
- [ ] **Step 2:** Update `src/lib/auth/session.ts`: fail closed (`return { valid: false }`) on DB query errors; throw if `createSession` DB insert fails; remove legacy stateless Base64 HMAC fallback.
- [ ] **Step 3:** Update `src/lib/auth/password.ts`: switch `scryptSync` to async `crypto.scrypt` (`promisify`), parse stored `N,r,p` params from `scrypt$N=...,r=...,p=...$salt$key`, and remove legacy unsalted SHA-256 verification branch.
- [ ] **Step 4:** Update `src/lib/security/rate-limit.ts` to cap `rateLimitMap` size (`MAX_ENTRIES = 10000`) and evict expired/oldest entries cleanly.
- [ ] **Step 5:** Create `src/lib/security/csrf.ts` (`verifySameOriginRequest(req)`) validating `Origin` / `Referer` against `Host` / `X-Forwarded-Host` / `NEXT_PUBLIC_SITE_URL` + optional JSON content-type enforcement; wrap `requireAdminAuth` in `src/lib/security/guards.ts` in `try/catch` returning generic 401/500 responses.
- [ ] **Step 6:** Update `src/services/auth.service.ts`: enforce both per-IP and global per-account (`login:account:${normalizedEmail}`) rate limits, return uniform `401 Invalid email or password` errors (no account enumeration), and add `verifyCurrentPassword(email, currentPassword)`.
- [ ] **Step 7:** Write/update `tests/auth-password.test.ts`, `tests/rate-limit.test.ts`, and `tests/security-auth.test.ts`, then run `npx vitest run`.

---

### Task 2: Validation, Sanitization, API Routes, Proxy Guard & Security Headers
**Files:**
- Create: `src/lib/security/sanitize.ts`
- Modify: `src/lib/validation/schemas.ts`
- Create: `src/proxy.ts`
- Modify: `next.config.ts`
- Modify: `src/app/api/admin/login/route.ts`, `src/app/api/admin/logout/route.ts`, `src/app/api/admin/change-password/route.ts`, `src/app/api/admin/data/route.ts`, `src/app/api/admin/profile/route.ts`, `src/app/api/admin/projects/route.ts`, `src/app/api/admin/projects/[id]/route.ts`, `src/app/api/admin/skills/route.ts`, `src/app/api/admin/skills/[id]/route.ts`, `src/app/api/admin/experience/route.ts`, `src/app/api/admin/experience/[id]/route.ts`, `src/app/api/admin/certificates/route.ts`, `src/app/api/admin/certificates/[id]/route.ts`
- Modify: `src/app/api/github-chart/route.ts`, `src/lib/github-svg.ts`, `src/app/api/leetcode-chart/route.ts`, `src/app/api/activity/github/route.ts`, `src/app/api/activity/leetcode/route.ts`, `src/app/api/portfolio/data/route.ts`, `src/app/api/portfolio/stream/route.ts`, `src/lib/realtime/events.ts`
- Modify: `tests/validation.test.ts`
- Create: `tests/api-security.test.ts`

- [ ] **Step 1:** Create `src/lib/security/sanitize.ts` (`sanitizeExternalUrl`, `escapeXml`, `sanitizePlainText`, `parsePositiveIntId`).
- [ ] **Step 2:** Update `src/lib/validation/schemas.ts`: restrict all URLs to `http:` / `https:`, require `currentPassword` on `changePasswordSchema`, enforce `.max()` lengths across all fields/arrays, and refine `contactMessageSchema` (supporting optional email, topic, message, and honeypot).
- [ ] **Step 3:** Create `src/proxy.ts` (Next.js 16 proxy convention) to protect `/admin` (redirecting unauthenticated visitors to `/admin/login` while checking signed session cookie presence/HMAC shape optimistically before rendering admin bundle) and `/api/admin/*` (except `/api/admin/login`), plus setting `X-Robots-Tag: noindex, nofollow` on `/admin` and `/api/*`.
- [ ] **Step 4:** Harden `next.config.ts`: `poweredByHeader: false`, `productionBrowserSourceMaps: false`, tighten CSP (`'unsafe-eval'` dev-only, `object-src 'none'`, explicit `connect-src` without `https:`/`wss:` wildcards, conditional `googletagmanager.com` / `google-analytics.com` when GA ID is set), add `Cross-Origin-Opener-Policy: same-origin` and `images.formats: ['image/avif', 'image/webp']`.
- [ ] **Step 5:** Harden all `/api/admin/**` routes: `verifySameOriginRequest` on mutating endpoints, `parsePositiveIntId` on `[id]` routes, `currentPassword` verification on `/api/admin/change-password` + `sameSite: 'strict'` on session cookie, `Cache-Control: no-store`, and generic 500 error responses (no raw `err.message`).
- [ ] **Step 6:** Harden public API routes: drop `ghchart.rshah.org` proxy & regex sanitizer in `/api/github-chart`, lock `/api/leetcode-chart` to `'Saran-R'`, XML-escape all SVG text/attributes, add strict `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox` on SVG responses, rate limit public APIs, cache `/api/portfolio/data` (`s-maxage=30, stale-while-revalidate=60`), remove the infinite 2.5s DB polling loop in `src/lib/realtime/events.ts`, and add `ReadableStream.cancel()` cleanup + max duration on `/api/portfolio/stream`.
- [ ] **Step 7:** Update `tests/validation.test.ts` and add `tests/api-security.test.ts`; run `npx vitest run`.

---

### Task 3: Contact API + Admin Inbox, Caching/Performance, Dependencies & Cleanup
**Files:**
- Create: `src/repositories/messages.repository.ts`, `src/services/messages.service.ts`
- Create: `src/app/api/contact/route.ts`, `src/app/api/admin/messages/route.ts`, `src/app/api/admin/messages/[id]/route.ts`
- Create: `src/lib/data/portfolio-cache.ts`
- Modify: `src/lib/cache/revalidate.ts`, `src/services/profile.service.ts`, `src/services/projects.service.ts`, `src/services/skills.service.ts`, `src/services/experience.service.ts`, `src/services/certificates.service.ts`
- Modify: `src/services/github.service.ts`, `src/services/leetcode.service.ts`, `src/lib/logos.ts`
- Modify: `src/app/admin/page.tsx`
- Modify: `package.json`, `.gitignore`, `.env.example`, `scripts/clear-database.js`, `scripts/backup-before-clear.json`
- Delete: `public/og-image.svg`, `src/lib/neon/auth.ts`, `src/lib/neon/functions.ts`, `src/lib/neon/realtime.ts`

- [ ] **Step 1:** Implement `messages.repository.ts`, `messages.service.ts`, `POST /api/contact` (origin check, rate limit, Zod validation, honeypot, text sanitization, DB insert into `guestbook_messages`), and `GET/DELETE /api/admin/messages` + include `messages` in `/api/admin/data`.
- [ ] **Step 2:** Create `src/lib/data/portfolio-cache.ts` using `React.cache` + `unstable_cache` (`tags: ['portfolio-data'], revalidate: 60`) and fix `src/lib/cache/revalidate.ts` (`revalidateTag('portfolio-data', { expire: 0 })` + `revalidatePath('/')`).
- [ ] **Step 3:** Update `github.service.ts` (replace `indigo` colors with `sky`) and `leetcode.service.ts` (fetch `totalSubmissionNum` in GraphQL so `acceptanceRate` isn't computed against hardcoded `450`).
- [ ] **Step 4:** Update `src/lib/logos.ts`: remove hardcoded `'pk_bIuq9jRhRO-QRCdxlZWt4Q'` fallback, fix `'c'` -> `'oracle'` substring bug via token matching, remove `#5c3ee8`/`#150458` purple tints, and request compact 2x logo sizes (`max 128px`).
- [ ] **Step 5:** Update `src/app/admin/page.tsx`: add `currentPassword` input in password change form, add Messages Inbox tab (`guestbook_messages` view/delete), add `url` field to Create Certificate, require `description` in Create Project, surface errors on failed deletes, fix mobile wrapping/toast bounds/ARIA labels/remove `rounded-full` pill badge.
- [ ] **Step 6:** Uninstall unused `@neon/env` & `@neondatabase/serverless`, run `npm audit fix` (for `minimatch` devDep), delete unused `public/og-image.svg` and unused `src/lib/neon/{auth,functions,realtime}.ts`, deduplicate `.gitignore` + add `!.env.example`, update `.env.example`, fix `scripts/clear-database.js` (`rejectUnauthorized: true`), and remove test row from `scripts/backup-before-clear.json`.

---

### Task 4: Legal Pages (`/privacy`, `/terms`), Domain Metadata, GA4/Search Console, OG/WhatsApp Preview & Asset Compression
**Files:**
- Create: `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`
- Modify: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/opengraph-image.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, `src/app/not-found.tsx`, `public/favicon.svg`
- Modify: `tests/seo.test.ts`

- [ ] **Step 1:** Create `/privacy` and `/terms` pages matching the dark `#090a0f` obsidian design with proper `Metadata`, canonical URLs, clickable contact links, and back-to-home navigation.
- [ ] **Step 2:** Update `src/app/layout.tsx`: default `SITE_URL` to `'https://technosaran.me'`, remove `generator`, remove all `—` em-dashes, add optional `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` verification meta tag, and load Google Analytics (`https://www.googletagmanager.com/gtag/js`) via `next/script` ONLY when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set.
- [ ] **Step 3:** Update `src/app/page.tsx`: replace `force-dynamic; revalidate = 0` with cached portfolio loader (`getCachedPortfolioData` + `revalidate = 60`), normalize `'SARAN R'` -> `'Saran R'` in metadata/JSON-LD, remove em-dashes, escape `<` -> `\u003c` in JSON-LD script, and pass `githubData`, `leetcodeData`, and `isRealtimeConnected` cleanly!
- [ ] **Step 4:** Update `src/app/opengraph-image.tsx` for reliable WhatsApp/social link previews: remove unsupported `filter: 'blur(80px)'`, remove `borderRadius: '9999px'` pill, remove em-dash in `alt`, derive host dynamically from `SITE_URL`, and verify rendered PNG size `< 300KB`.
- [ ] **Step 5:** Update `src/app/sitemap.ts` (include `/`, `/privacy`, `/terms` with `technosaran.me` fallback), `src/app/robots.ts`, `src/app/manifest.ts` (remove em-dash), `src/app/not-found.tsx` (remove unused `ArrowLeft`, remove em-dash & blue theme/pill badge, match `#090a0f` + emerald palette), and minify `public/favicon.svg`.
- [ ] **Step 6:** Expand `tests/seo.test.ts` to cover `/privacy` and `/terms` in sitemap and ensure zero `#` fragments or em-dashes in SEO routes.

---

### Task 5: Anti-"Vibe-Coded" UI Overhaul, Mobile Responsiveness, Accessibility & WhatsApp/Contact Flow
**Files:**
- Delete: `src/components/SpotlightCard.tsx`, `src/components/ScrollProgressBar.tsx`, `src/components/ScrollReveal.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/components/PortfolioClientShell.tsx`, `src/components/Navbar.tsx`, `src/components/PortfolioSectionsLive.tsx`, `src/components/InteractiveHero.tsx`, `src/components/ContactSection.tsx`, `src/components/ProjectsShowcase.tsx`, `src/components/CertificatesShowcase.tsx`, `src/components/ActivityShowcase.tsx`, `src/components/SkillsNucleus.tsx`, `src/components/CommandMenu.tsx`, `src/components/Toast.tsx`, `src/components/TechLogos.tsx`, `src/lib/fallback-data.ts`

- [ ] **Step 1:** Update `src/app/globals.css`: remove `.card-spotlight` cursor animation CSS, remove `.animate-on-scroll*`/`.stagger-children` scroll hiding CSS, remove unused `.animate-orbit-*`, replace indigo `rgba(99,102,241,...)` glow with emerald/sky, and fix `body.menu-open` (`overflow: hidden` without `position: fixed; inset: 0` scroll jump).
- [ ] **Step 2:** Delete `SpotlightCard.tsx`, `ScrollProgressBar.tsx`, `ScrollReveal.tsx`; update `PortfolioClientShell.tsx` to include a `"Skip to main content"` accessibility link and remove `ScrollProgressBar`.
- [ ] **Step 3:** Update `Navbar.tsx`: fix `useEffect` dependency warning (`toggleMobileMenu`), use `aria-current={isActive ? 'true' : undefined}`, include `Resume (PDF)` in the mobile drawer and desktop/laptop (`md:inline-flex`), ensure `44px` tap targets on mobile, and keep logo clickable via `<Link href="/">`.
- [ ] **Step 4:** Update `PortfolioSectionsLive.tsx` & `InteractiveHero.tsx`: pass live `githubData` & `leetcodeData` into `InteractiveHero`; remove `Sparkles` icon, `SpotlightCard`, `violet`/`indigo` classes, `rounded-full` status pill, `animate-ping`, and vague `"Building intelligent systems with Saran R."` / `"System Dossier"` fluff; add Privacy & Terms footer links and `44px` accessible icon targets.
- [ ] **Step 5:** Update `ContactSection.tsx`: wire form submission to `POST /api/contact` with inline success & error banners, field validation, honeypot field, clean non-placeholder labels/hints (no `"Jane Doe"`/`"jane@company.com"`), keep `"Open in Email App"` & `"Copy Message"`, and add clean **"Message on WhatsApp"** link (`https://wa.me/916384957740?...`) alongside clickable `mailto:` and `tel:` cards!
- [ ] **Step 6:** Clean `ProjectsShowcase.tsx`, `CertificatesShowcase.tsx`, `ActivityShowcase.tsx`, `SkillsNucleus.tsx`, `CommandMenu.tsx`, `Toast.tsx`, `TechLogos.tsx`, and `fallback-data.ts`:
  - Remove all `purple`/`violet`/`indigo`/`#6366F1`/`#818CF8`/`#a5b4fc` colors.
  - Fix `NASSCOM-DATA-GOLD-2025` competency lookup in `CertificatesShowcase.tsx`.
  - Fix mobile overflow in `Toast.tsx`, `CommandMenu.tsx`, `SkillsNucleus.tsx` (clean responsive Matrix/Orbital sizing without SSR hydration flip or sub-10px fonts or flashy ripples), and `ActivityShowcase.tsx` (scroll indicator & `role="tablist"`/`tab`).
  - Sanitize all external URLs with `sanitizeExternalUrl()` before `href` or `window.open()`.
  - Fix heading hierarchy (`h2` -> `h3`), WCAG contrast (`text-zinc-400` where `zinc-500`/`zinc-600` failed on dark surfaces), and focus-visible states.

---

### Task 6: Infrastructure (Domain & Backups) & Full Verification Gate
**Files:** No source files modified (infrastructure + verification).
- [ ] **Step 1:** Enable Neon snapshot schedule via `set_snapshot_schedule` on `br-snowy-term-b3max7fj` (and create pre-launch snapshot via `create_snapshot` if supported by `free_v3`; report exact Neon plan constraints if gated).
- [ ] **Step 2:** Attach `technosaran.me` and `www.technosaran.me` to `saran-portfolio` via `vercel domains add` and inspect required DNS records for Namecheap.
- [ ] **Step 3:** Run full verification commands:
  - `npx tsc --noEmit`
  - `npx eslint . --max-warnings=0`
  - `npm test`
  - `npm run build`
- [ ] **Step 4:** Start local production server (`npm run start`) and verify live via Chrome DevTools MCP across desktop (`1440×900`) and mobile (`375×812` and `320×568`):
  - Zero horizontal overflow, zero console/page errors, all links & buttons verified, Contact form tested end-to-end (including DB record cleanup after test), `/privacy`, `/terms`, `/404`, `/admin` redirect, `/opengraph-image` PNG byte size < 300KB & OG tags, and Lighthouse audit scores!
