import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { PORTFOLIO_CACHE_TAG } from '@/lib/cache/revalidate';
import { profileService } from '@/services/profile.service';
import { projectsService } from '@/services/projects.service';
import { skillsService } from '@/services/skills.service';
import { experienceService } from '@/services/experience.service';
import { certificatesService } from '@/services/certificates.service';
import { fetchGitHubData, GitHubActivityData } from '@/services/github.service';
import { fetchLeetCodeData, LeetCodeActivityData } from '@/services/leetcode.service';
import {
  FALLBACK_PROFILE,
  FALLBACK_PROJECTS,
  FALLBACK_SKILLS,
  FALLBACK_EXPERIENCE,
  FALLBACK_CERTIFICATES,
} from '@/lib/fallback-data';
import type { Profile, Project, Skill, Experience, Certificate } from '@/lib/neon/db';

export interface CachedPortfolioData {
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  experience: Experience[];
  certificates: Certificate[];
  dataSource: 'database' | 'fallback';
}

export interface CachedExternalActivity {
  githubData: GitHubActivityData;
  leetcodeData: LeetCodeActivityData;
}

function getFallbackPortfolioData(): CachedPortfolioData {
  return {
    profile: FALLBACK_PROFILE,
    projects: FALLBACK_PROJECTS,
    skills: FALLBACK_SKILLS,
    experience: FALLBACK_EXPERIENCE,
    certificates: FALLBACK_CERTIFICATES,
    dataSource: 'fallback',
  };
}

const TRANSIENT_DB_ERROR_REGEX =
  /connection terminated|connection timeout|etimedout|econnreset|econnrefused|socket hang up/i;

function isTransientDbError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  const causeMessage =
    err instanceof Error && err.cause instanceof Error ? err.cause.message : '';
  return TRANSIENT_DB_ERROR_REGEX.test(message) || TRANSIENT_DB_ERROR_REGEX.test(causeMessage);
}

async function loadPortfolioSnapshotSequentially(): Promise<CachedPortfolioData> {
  // Execute sequentially so pg.Pool opens/warms 1 connection and reuses it across all 5 tables
  // instead of triggering a 5-connection cold-start handshake storm against Neon's pooler.
  const profile = await profileService.getProfile();
  const projects = await projectsService.getAllProjects();
  const skills = await skillsService.getAllSkills();
  const experience = await experienceService.getAllExperience();
  const certificates = await certificatesService.getAllCertificates();

  return {
    profile: profile || FALLBACK_PROFILE,
    projects,
    skills,
    experience,
    certificates,
    dataSource: 'database',
  };
}

const getCachedDbPortfolio = unstable_cache(
  async (): Promise<CachedPortfolioData> => {
    try {
      return await loadPortfolioSnapshotSequentially();
    } catch (err) {
      if (process.env.VITEST !== 'true' && isTransientDbError(err)) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        return await loadPortfolioSnapshotSequentially();
      }
      throw err;
    }
  },
  ['portfolio-data-v1'],
  {
    tags: [PORTFOLIO_CACHE_TAG],
    revalidate: 60,
  }
);

export const getCachedPortfolioData = cache(async (): Promise<CachedPortfolioData> => {
  if (!process.env.DATABASE_URL) {
    return getFallbackPortfolioData();
  }

  try {
    return await getCachedDbPortfolio();
  } catch (err) {
    console.warn(
      '[PORTFOLIO CACHE FALLBACK]',
      err instanceof Error ? err.message : String(err)
    );
    return getFallbackPortfolioData();
  }
});

export const getCachedProfile = cache(async (): Promise<Profile> => {
  const data = await getCachedPortfolioData();
  return data.profile;
});

const getCachedExternalActivityInner = unstable_cache(
  async (): Promise<CachedExternalActivity> => {
    const [githubData, leetcodeData] = await Promise.all([
      fetchGitHubData('technosaran'),
      fetchLeetCodeData('techno_saran', { revalidate: 60 }),
    ]);

    return { githubData, leetcodeData };
  },
  ['external-activity-v3'],
  {
    tags: ['external-activity'],
    revalidate: 60,
  }
);

export const getCachedExternalActivity = cache(async (): Promise<CachedExternalActivity> => {
  try {
    return await getCachedExternalActivityInner();
  } catch (err) {
    console.warn(
      '[EXTERNAL ACTIVITY CACHE FALLBACK]',
      err instanceof Error ? err.message : String(err)
    );
    const [githubData, leetcodeData] = await Promise.all([
      fetchGitHubData('technosaran'),
      fetchLeetCodeData('techno_saran', { revalidate: 60 }),
    ]);
    return { githubData, leetcodeData };
  }
});
