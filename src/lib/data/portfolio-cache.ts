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

const getCachedDbPortfolio = unstable_cache(
  async (): Promise<CachedPortfolioData> => {
    const [profile, projects, skills, experience, certificates] = await Promise.all([
      profileService.getProfile(),
      projectsService.getAllProjects(),
      skillsService.getAllSkills(),
      experienceService.getAllExperience(),
      certificatesService.getAllCertificates(),
    ]);

    return {
      profile: profile || FALLBACK_PROFILE,
      projects,
      skills,
      experience,
      certificates,
      dataSource: 'database',
    };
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
