import { NextRequest, NextResponse } from 'next/server';
import { profileService } from '@/services/profile.service';
import { projectsService } from '@/services/projects.service';
import { skillsService } from '@/services/skills.service';
import { experienceService } from '@/services/experience.service';
import { certificatesService } from '@/services/certificates.service';
import { checkDistributedRateLimit } from '@/lib/security/rate-limit';
import { getClientIp } from '@/lib/security/sanitize';
import {
  FALLBACK_PROFILE,
  FALLBACK_PROJECTS,
  FALLBACK_SKILLS,
  FALLBACK_EXPERIENCE,
  FALLBACK_CERTIFICATES,
} from '@/lib/fallback-data';

export const dynamic = 'force-dynamic';

const DB_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
};

const FALLBACK_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=30',
};

const LIVE_NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache',
  'CDN-Cache-Control': 'no-store',
  'Vercel-CDN-Cache-Control': 'no-store',
};

export async function GET(req?: NextRequest) {
  const isLiveRequest =
    req?.nextUrl?.searchParams?.get('live') === '1' ||
    req?.headers?.get('x-realtime-sync') === '1';

  const ip = req ? getClientIp(req) : 'unknown';
  const rateLimit = await checkDistributedRateLimit({
    key: `portfolio-data:${ip}`,
    max: 60,
    windowMs: 60_000,
  });

  if (!rateLimit.success) {
    return NextResponse.json(
      { success: false, error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.resetInSeconds) } }
    );
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        success: true,
        source: 'fallback',
        data: {
          profile: FALLBACK_PROFILE,
          projects: FALLBACK_PROJECTS,
          skills: FALLBACK_SKILLS,
          experience: FALLBACK_EXPERIENCE,
          certificates: FALLBACK_CERTIFICATES,
        },
      },
      { status: 200, headers: isLiveRequest ? LIVE_NO_STORE_HEADERS : FALLBACK_CACHE_HEADERS }
    );
  }

  try {
    // Query sequentially to reuse 1 pooled connection instead of saturating Neon's serverless pool limit
    const profile = await profileService.getProfile();
    const projects = await projectsService.getAllProjects();
    const skills = await skillsService.getAllSkills();
    const experience = await experienceService.getAllExperience();
    const certificates = await certificatesService.getAllCertificates();

    return NextResponse.json(
      {
        success: true,
        source: 'database',
        data: {
          profile: profile || FALLBACK_PROFILE,
          projects,
          skills,
          experience,
          certificates,
        },
      },
      { status: 200, headers: isLiveRequest ? LIVE_NO_STORE_HEADERS : DB_CACHE_HEADERS }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database query error';
    console.warn('[PORTFOLIO DATA FALLBACK]', message);
    return NextResponse.json(
      {
        success: true,
        source: 'fallback',
        data: {
          profile: FALLBACK_PROFILE,
          projects: FALLBACK_PROJECTS,
          skills: FALLBACK_SKILLS,
          experience: FALLBACK_EXPERIENCE,
          certificates: FALLBACK_CERTIFICATES,
        },
      },
      { status: 200, headers: isLiveRequest ? LIVE_NO_STORE_HEADERS : FALLBACK_CACHE_HEADERS }
    );
  }
}
