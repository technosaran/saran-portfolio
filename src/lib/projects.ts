import type { Project } from '@/lib/neon/db';
import { normalizeDashes } from '@/lib/seo';

export interface ProjectDomainTheme {
  topBar: string;
  badge: string;
  bulletDot: string;
  cardGlow: string;
}

/**
 * Generates a stable, URL-safe slug from a project title.
 */
export function slugifyProjectTitle(title: string): string {
  const clean = normalizeDashes(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'project';
}

/**
 * Resolves a project by its slugified title or numeric ID string.
 */
export function findProjectBySlug(projects: Project[], slug: string): Project | undefined {
  const normalizedSlug = slug.trim().toLowerCase();
  return projects.find(
    (project) =>
      slugifyProjectTitle(project.title) === normalizedSlug ||
      String(project.id) === normalizedSlug
  );
}

/**
 * Derives a concise domain classification tag from project title, description, and stack.
 */
export function getProjectDomainTag(project: Project): string {
  const title = (project.title || '').toLowerCase();
  const desc = (project.description || '').toLowerCase();
  const stack = (project.tech_stack || []).map((t) => t.toLowerCase());

  const hasTech = (...terms: string[]) =>
    terms.some(
      (term) =>
        stack.some((s) => s.includes(term)) || title.includes(term) || desc.includes(term)
    );

  if (hasTech('yolo', 'opencv', 'vision', 'detection', 'image', 'video')) {
    return 'Computer Vision · PyTorch';
  }
  if (hasTech('spacy', 'nlp', 'ner', 'transformer', 'bert', 'text', 'huggingface')) {
    return 'NLP · Scikit-Learn';
  }
  if (hasTech('aws', 'docker', 'cloud', 'kubernetes', 'ec2', 's3', 'infra')) {
    return 'Cloud Systems · AWS';
  }
  if (hasTech('next', 'react', 'postgres', 'drizzle', 'supabase', 'neon', 'full-stack', 'wealth')) {
    return 'Full-Stack · Next.js 16';
  }
  if (hasTech('pytorch', 'tensorflow', 'model', 'learning')) {
    return 'Deep Learning · PyTorch';
  }
  return 'Software Engineering';
}

export function getProjectDomainTheme(domainTag: string): ProjectDomainTheme {
  if (domainTag.includes('Full-Stack')) {
    return {
      topBar: 'from-cyan-400 via-sky-400 to-emerald-400',
      badge: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300',
      bulletDot: 'bg-cyan-400',
      cardGlow: 'hover:border-cyan-400/40',
    };
  }
  if (domainTag.includes('Computer Vision')) {
    return {
      topBar: 'from-amber-400 via-orange-400 to-rose-400',
      badge: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
      bulletDot: 'bg-amber-400',
      cardGlow: 'hover:border-amber-400/40',
    };
  }
  if (domainTag.includes('NLP')) {
    return {
      topBar: 'from-sky-400 via-cyan-400 to-teal-400',
      badge: 'border-sky-400/30 bg-sky-500/10 text-sky-300',
      bulletDot: 'bg-sky-400',
      cardGlow: 'hover:border-sky-400/40',
    };
  }
  if (domainTag.includes('Cloud')) {
    return {
      topBar: 'from-sky-400 via-cyan-400 to-emerald-400',
      badge: 'border-sky-400/30 bg-sky-500/10 text-sky-300',
      bulletDot: 'bg-sky-400',
      cardGlow: 'hover:border-sky-400/40',
    };
  }
  if (domainTag.includes('Deep Learning')) {
    return {
      topBar: 'from-rose-400 via-orange-400 to-amber-400',
      badge: 'border-rose-400/30 bg-rose-500/10 text-rose-300',
      bulletDot: 'bg-rose-400',
      cardGlow: 'hover:border-rose-400/40',
    };
  }
  return {
    topBar: 'from-emerald-400 to-cyan-400',
    badge: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    bulletDot: 'bg-emerald-400',
    cardGlow: 'hover:border-emerald-400/40',
  };
}
