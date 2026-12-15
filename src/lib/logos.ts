/**
 * High-Resolution Universal Logo Resolver & Logo.dev Integration
 * Multi-tier logo resolution system supporting Logo.dev API, Devicon Vector SVGs,
 * Unavatar, Google Favicon V2, and handcrafted SVG fallbacks.
 */

export interface EntityInfo {
  domain: string;
  brandColor?: string;
  deviconName?: string;
  deviconVariant?: string;
  iconUrl?: string;
  displayName?: string;
  preferLocalSvg?: boolean;
}

// Canonical Domain & Vector Registry for Corporations, Providers, Partners & Tech
export const ENTITY_REGISTRY: Record<string, EntityInfo> = {
  // --- Certification Providers & Academic Institutions ---
  'infosys': { domain: 'infosys.com', brandColor: '#007cc3', iconUrl: 'https://cdn.simpleicons.org/infosys/007CC3', displayName: 'Infosys', preferLocalSvg: true },
  'infosys springboard': { domain: 'infosys.com', brandColor: '#007cc3', iconUrl: 'https://cdn.simpleicons.org/infosys/007CC3', displayName: 'Infosys Springboard', preferLocalSvg: true },
  'oracle': { domain: 'oracle.com', brandColor: '#f80000', deviconName: 'oracle', displayName: 'Oracle', preferLocalSvg: true },
  'oracle university': { domain: 'oracle.com', brandColor: '#f80000', deviconName: 'oracle', displayName: 'Oracle University', preferLocalSvg: true },
  'ibm': { domain: 'ibm.com', brandColor: '#0f62fe', displayName: 'IBM', preferLocalSvg: true },
  'ibm skillsbuild': { domain: 'ibm.com', brandColor: '#0f62fe', displayName: 'IBM SkillsBuild', preferLocalSvg: true },
  'aws': { domain: 'aws.amazon.com', brandColor: '#ff9900', deviconName: 'amazonwebservices', deviconVariant: 'plain-wordmark', displayName: 'Amazon Web Services' },
  'amazon web services': { domain: 'aws.amazon.com', brandColor: '#ff9900', deviconName: 'amazonwebservices', deviconVariant: 'plain-wordmark', displayName: 'Amazon Web Services' },
  'coursera': { domain: 'coursera.org', brandColor: '#0056d2', iconUrl: 'https://cdn.simpleicons.org/coursera/0056D2', displayName: 'Coursera', preferLocalSvg: true },
  'guvi': { domain: 'guvi.in', brandColor: '#00b074', displayName: 'GUVI Geek Networks', preferLocalSvg: true },
  'guvi geek networks': { domain: 'guvi.in', brandColor: '#00b074', displayName: 'GUVI Geek Networks', preferLocalSvg: true },
  'google': { domain: 'google.com', brandColor: '#4285f4', deviconName: 'google', iconUrl: 'https://cdn.simpleicons.org/google/4285F4', displayName: 'Google', preferLocalSvg: true },
  'google for education': { domain: 'google.com', brandColor: '#4285f4', iconUrl: 'https://cdn.simpleicons.org/google/4285F4', displayName: 'Google for Education', preferLocalSvg: true },
  'nasscom': { domain: 'nasscom.in', brandColor: '#0d47a1', displayName: 'NASSCOM', preferLocalSvg: true },
  'futureskills prime': { domain: 'futureskillsprime.in', brandColor: '#ff6f00', displayName: 'FutureSkills Prime', preferLocalSvg: true },
  'edunet': { domain: 'edunetfoundation.org', brandColor: '#00838f', displayName: 'Edunet Foundation', preferLocalSvg: true },
  'edunet foundation': { domain: 'edunetfoundation.org', brandColor: '#00838f', displayName: 'Edunet Foundation', preferLocalSvg: true },
  'aicte': { domain: 'aicte-india.org', brandColor: '#ff7043', displayName: 'AICTE' },
  'codtech': { domain: 'codtechitsolutions.com', brandColor: '#2563eb', displayName: 'CodTech IT Solutions', preferLocalSvg: true },
  'codtech it solutions': { domain: 'codtechitsolutions.com', brandColor: '#2563eb', displayName: 'CodTech IT Solutions', preferLocalSvg: true },
  'panimalar': { domain: 'panimalar.ac.in', brandColor: '#1e3a8a', displayName: 'Panimalar Engineering College' },
  'panimalar engineering college': { domain: 'panimalar.ac.in', brandColor: '#1e3a8a', displayName: 'Panimalar Engineering College' },

  // --- Programming Languages & Frameworks ---
  'python': { domain: 'python.org', deviconName: 'python', brandColor: '#3776ab', displayName: 'Python' },
  'java': { domain: 'oracle.com', deviconName: 'java', brandColor: '#f89820', displayName: 'Java' },
  'typescript': { domain: 'typescriptlang.org', deviconName: 'typescript', brandColor: '#3178c6', displayName: 'TypeScript' },
  'ts': { domain: 'typescriptlang.org', deviconName: 'typescript', brandColor: '#3178c6', displayName: 'TypeScript' },
  'javascript': { domain: 'developer.mozilla.org', deviconName: 'javascript', brandColor: '#f7df1e', displayName: 'JavaScript' },
  'js': { domain: 'developer.mozilla.org', deviconName: 'javascript', brandColor: '#f7df1e', displayName: 'JavaScript' },
  'next.js': { domain: 'nextjs.org', deviconName: 'nextjs', iconUrl: 'https://cdn.simpleicons.org/nextdotjs/FFFFFF', brandColor: '#ffffff', displayName: 'Next.js' },
  'next.js 16': { domain: 'nextjs.org', deviconName: 'nextjs', iconUrl: 'https://cdn.simpleicons.org/nextdotjs/FFFFFF', brandColor: '#ffffff', displayName: 'Next.js 16' },
  'nextjs': { domain: 'nextjs.org', deviconName: 'nextjs', iconUrl: 'https://cdn.simpleicons.org/nextdotjs/FFFFFF', brandColor: '#ffffff', displayName: 'Next.js' },
  'next js': { domain: 'nextjs.org', deviconName: 'nextjs', iconUrl: 'https://cdn.simpleicons.org/nextdotjs/FFFFFF', brandColor: '#ffffff', displayName: 'Next.js' },
  'react': { domain: 'react.dev', deviconName: 'react', brandColor: '#61dafb', displayName: 'React' },
  'react.js': { domain: 'react.dev', deviconName: 'react', brandColor: '#61dafb', displayName: 'React.js' },
  'node.js': { domain: 'nodejs.org', deviconName: 'nodejs', brandColor: '#339933', displayName: 'Node.js' },
  'nodejs': { domain: 'nodejs.org', deviconName: 'nodejs', brandColor: '#339933', displayName: 'Node.js' },
  'express': { domain: 'expressjs.com', deviconName: 'express', iconUrl: 'https://cdn.simpleicons.org/express/FFFFFF', brandColor: '#ffffff', displayName: 'Express.js' },
  'express.js': { domain: 'expressjs.com', deviconName: 'express', iconUrl: 'https://cdn.simpleicons.org/express/FFFFFF', brandColor: '#ffffff', displayName: 'Express.js' },
  'tailwind': { domain: 'tailwindcss.com', deviconName: 'tailwindcss', brandColor: '#38bdf8', displayName: 'Tailwind CSS' },
  'tailwindcss': { domain: 'tailwindcss.com', deviconName: 'tailwindcss', brandColor: '#38bdf8', displayName: 'Tailwind CSS' },
  'tailwind css': { domain: 'tailwindcss.com', deviconName: 'tailwindcss', brandColor: '#38bdf8', displayName: 'Tailwind CSS' },

  // --- AI, Machine Learning & Data Science ---
  'pytorch': { domain: 'pytorch.org', deviconName: 'pytorch', brandColor: '#ee4c2c', displayName: 'PyTorch' },
  'torch': { domain: 'pytorch.org', deviconName: 'pytorch', brandColor: '#ee4c2c', displayName: 'PyTorch' },
  'opencv': { domain: 'opencv.org', deviconName: 'opencv', brandColor: '#0ea5e9', displayName: 'OpenCV' },
  'scikit-learn': { domain: 'scikit-learn.org', deviconName: 'scikitlearn', brandColor: '#f7931e', displayName: 'Scikit-Learn' },
  'sklearn': { domain: 'scikit-learn.org', deviconName: 'scikitlearn', brandColor: '#f7931e', displayName: 'Scikit-Learn' },
  'pandas': { domain: 'pandas.pydata.org', deviconName: 'pandas', iconUrl: 'https://cdn.simpleicons.org/pandas/FFFFFF', brandColor: '#0ea5e9', displayName: 'Pandas' },
  'numpy': { domain: 'numpy.org', deviconName: 'numpy', brandColor: '#013243', displayName: 'NumPy' },
  'spacy': { domain: 'spacy.io', iconUrl: 'https://cdn.simpleicons.org/spacy/09A3D5', brandColor: '#09a3d5', displayName: 'SpaCy' },
  'computer vision': { domain: 'opencv.org', deviconName: 'opencv', brandColor: '#0ea5e9', displayName: 'Computer Vision' },
  'cuda': { domain: 'nvidia.com', brandColor: '#76b900', displayName: 'NVIDIA CUDA' },

  // --- Databases, Cloud & DevOps ---
  'postgresql': { domain: 'postgresql.org', deviconName: 'postgresql', brandColor: '#336791', displayName: 'PostgreSQL' },
  'postgres': { domain: 'postgresql.org', deviconName: 'postgresql', brandColor: '#336791', displayName: 'PostgreSQL' },
  'supabase': { domain: 'supabase.com', deviconName: 'supabase', brandColor: '#3ecf8e', displayName: 'Supabase' },
  'mongodb': { domain: 'mongodb.com', deviconName: 'mongodb', brandColor: '#47a248', displayName: 'MongoDB' },
  'docker': { domain: 'docker.com', deviconName: 'docker', brandColor: '#2496ed', displayName: 'Docker' },
  'aws cloud': { domain: 'aws.amazon.com', deviconName: 'amazonwebservices', deviconVariant: 'plain-wordmark', brandColor: '#ff9900', displayName: 'AWS Cloud' },
  'git': { domain: 'git-scm.com', deviconName: 'git', brandColor: '#f05032', displayName: 'Git' },
  'github': { domain: 'github.com', deviconName: 'github', iconUrl: 'https://cdn.simpleicons.org/github/FFFFFF', brandColor: '#ffffff', displayName: 'GitHub' },
  'git & github': { domain: 'github.com', deviconName: 'git', brandColor: '#ffffff', displayName: 'Git & GitHub' },
  'vercel': { domain: 'vercel.com', iconUrl: 'https://cdn.simpleicons.org/vercel/FFFFFF', brandColor: '#ffffff', displayName: 'Vercel' },
  'render': { domain: 'render.com', iconUrl: 'https://cdn.simpleicons.org/render/46E3B7', brandColor: '#46e3b7', displayName: 'Render' },
  'neon': { domain: 'neon.tech', iconUrl: 'https://cdn.simpleicons.org/neon/00E599', brandColor: '#00e599', displayName: 'Neon' },
  'sql': { domain: 'mysql.com', deviconName: 'mysql', iconUrl: 'https://cdn.simpleicons.org/mysql/38BDF8', brandColor: '#38bdf8', displayName: 'SQL' },
  'mysql': { domain: 'mysql.com', deviconName: 'mysql', iconUrl: 'https://cdn.simpleicons.org/mysql/38BDF8', brandColor: '#38bdf8', displayName: 'MySQL' },
  'linux': { domain: 'linux.org', deviconName: 'linux', brandColor: '#fcc624', displayName: 'Linux' },
  'leetcode': { domain: 'leetcode.com', iconUrl: 'https://cdn.simpleicons.org/leetcode/FFA116', brandColor: '#ffa116', displayName: 'LeetCode' },
  'linkedin': { domain: 'linkedin.com', deviconName: 'linkedin', brandColor: '#0a66c2', displayName: 'LinkedIn' },
  'tensorflow': { domain: 'tensorflow.org', deviconName: 'tensorflow', brandColor: '#ff6f00', displayName: 'TensorFlow' },
  'kubernetes': { domain: 'kubernetes.io', deviconName: 'kubernetes', iconUrl: 'https://cdn.simpleicons.org/kubernetes/326CE5', brandColor: '#326ce5', displayName: 'Kubernetes' },
  'redis': { domain: 'redis.io', deviconName: 'redis', brandColor: '#dc382d', displayName: 'Redis' },
  'graphql': { domain: 'graphql.org', deviconName: 'graphql', brandColor: '#e10098', displayName: 'GraphQL' },
  'fastapi': { domain: 'fastapi.tiangolo.com', deviconName: 'fastapi', iconUrl: 'https://cdn.simpleicons.org/fastapi/009688', brandColor: '#009688', displayName: 'FastAPI' },
  'django': { domain: 'djangoproject.com', deviconName: 'django', iconUrl: 'https://cdn.simpleicons.org/django/092E20', brandColor: '#092e20', displayName: 'Django' },
  'flask': { domain: 'flask.palletsprojects.com', deviconName: 'flask', iconUrl: 'https://cdn.simpleicons.org/flask/FFFFFF', brandColor: '#ffffff', displayName: 'Flask' },
  'huggingface': { domain: 'huggingface.co', iconUrl: 'https://cdn.simpleicons.org/huggingface/FFD21E', brandColor: '#ffd21e', displayName: 'Hugging Face' },
  'hugging face': { domain: 'huggingface.co', iconUrl: 'https://cdn.simpleicons.org/huggingface/FFD21E', brandColor: '#ffd21e', displayName: 'Hugging Face' },
  'drizzle': { domain: 'orm.drizzle.team', iconUrl: 'https://cdn.simpleicons.org/drizzle/C5F74F', brandColor: '#c5f74f', displayName: 'Drizzle ORM' },
  'drizzle orm': { domain: 'orm.drizzle.team', iconUrl: 'https://cdn.simpleicons.org/drizzle/C5F74F', brandColor: '#c5f74f', displayName: 'Drizzle ORM' },
  'prisma': { domain: 'prisma.io', deviconName: 'prisma', iconUrl: 'https://cdn.simpleicons.org/prisma/FFFFFF', brandColor: '#2d3748', displayName: 'Prisma' },
  'cloudflare': { domain: 'cloudflare.com', iconUrl: 'https://cdn.simpleicons.org/cloudflare/F38020', brandColor: '#f38020', displayName: 'Cloudflare' },
  'firebase': { domain: 'firebase.google.com', deviconName: 'firebase', brandColor: '#ffca28', displayName: 'Firebase' },
  'c++': { domain: 'isocpp.org', deviconName: 'cplusplus', brandColor: '#00599c', displayName: 'C++' },
  'cpp': { domain: 'isocpp.org', deviconName: 'cplusplus', brandColor: '#00599c', displayName: 'C++' },
  'rust': { domain: 'rust-lang.org', deviconName: 'rust', iconUrl: 'https://cdn.simpleicons.org/rust/FFFFFF', brandColor: '#dea584', displayName: 'Rust' },
  'golang': { domain: 'go.dev', deviconName: 'go', brandColor: '#00add8', displayName: 'Go' },
  'vite': { domain: 'vite.dev', deviconName: 'vitejs', brandColor: '#646cff', displayName: 'Vite' },
  'vue': { domain: 'vuejs.org', deviconName: 'vuejs', brandColor: '#4fc08d', displayName: 'Vue.js' },
  'angular': { domain: 'angular.dev', deviconName: 'angularjs', brandColor: '#dd0031', displayName: 'Angular' },
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findWordBoundaryIndex(haystack: string, needle: string): number {
  if (!needle) return -1;
  const regex = new RegExp(`(?:^|[^a-z0-9])(${escapeRegExp(needle)})(?:$|[^a-z0-9])`, 'i');
  const match = regex.exec(haystack);
  if (!match) return -1;
  const fullIndex = match.index;
  const offset = match[0].toLowerCase().indexOf(needle.toLowerCase());
  return fullIndex + Math.max(0, offset);
}

/**
 * Normalizes input name to find registry entry
 */
export function getEntityInfo(name: string): EntityInfo | null {
  if (!name) return null;
  const clean = name.toLowerCase().trim();
  if (!clean) return null;

  // 1. Direct exact match
  if (ENTITY_REGISTRY[clean]) return ENTITY_REGISTRY[clean];

  // 2a. Word-boundary match where the input contains a canonical registry key
  let bestMatch: { idx: number; len: number; info: EntityInfo } | null = null;
  for (const [key, val] of Object.entries(ENTITY_REGISTRY)) {
    const matchIdx = findWordBoundaryIndex(clean, key);
    if (matchIdx !== -1) {
      if (
        !bestMatch ||
        matchIdx < bestMatch.idx ||
        (matchIdx === bestMatch.idx && key.length > bestMatch.len)
      ) {
        bestMatch = { idx: matchIdx, len: key.length, info: val };
      }
    }
  }
  if (bestMatch) {
    return bestMatch.info;
  }

  // 2b. Multi-char word-boundary token match inside registry keys (never match <= 2 chars as substring)
  if (clean.length > 2) {
    for (const [key, val] of Object.entries(ENTITY_REGISTRY)) {
      if (findWordBoundaryIndex(key, clean) !== -1) {
        return val;
      }
    }
  }

  // 3. Heuristic domain extraction if already a domain or URL
  if (clean.includes('.')) {
    const extracted = clean.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0];
    if (extracted.length > 3) {
      return { domain: extracted };
    }
  }

  return null;
}

/**
 * Returns user-configured Logo.dev high-resolution PNG URL, or empty string if API key is unset
 */
export function getLogoDevUrl(domain: string, size: number = 64): string {
  const token = process.env.NEXT_PUBLIC_LOGOS_DEV_API_KEY?.trim();
  if (!token) {
    return '';
  }

  const params = new URLSearchParams();
  params.set('token', token);
  // Compact 2x retina scaling capped at 128px
  params.set('size', String(Math.min(128, Math.max(size * 2, 64))));
  params.set('format', 'png');
  params.set('retina', 'true');

  return `https://img.logo.dev/${encodeURIComponent(domain)}?${params.toString()}`;
}

/**
 * Returns Devicon Vector SVG for programming languages and frameworks
 */
export function getDeviconVectorUrl(deviconName: string, variant: string = 'original'): string {
  // Use jsdelivr CDN pinned to v2.16.0 for fast worldwide edge caching of official Devicon SVGs
  return `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${encodeURIComponent(
    deviconName
  )}/${encodeURIComponent(deviconName)}-${encodeURIComponent(variant)}.svg`;
}

/**
 * Returns Unavatar Vector/High-res brand logo
 */
export function getUnavatarUrl(domain: string): string {
  return `https://unavatar.io/${encodeURIComponent(domain)}?fallback=false`;
}

/**
 * Returns Google Favicon V2 128px
 */
export function getGoogleFaviconUrl(domain: string, size: number = 128): string {
  return `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://${encodeURIComponent(
    domain
  )}&size=${size}`;
}

/**
 * Multi-tier Candidate URL Generator
 * Generates an ordered cascade of high-definition URLs:
 * 1. Logo.dev Retina PNG (Primary, user-provided token)
 * 2. Devicon Vector SVG (Lossless vectors for tech)
 * 3. Unavatar Brand Vector
 * 4. Google Favicon V2
 */
export function getCandidateLogoUrls(name: string, size: number = 64): string[] {
  const info = getEntityInfo(name);
  if (!info) return [];

  const urls: string[] = [];

  // Dark-mode optimized official brand SVGs (Simple Icons) when configured
  if (info.iconUrl) {
    urls.push(info.iconUrl);
  }

  // Official Devicon vector SVG
  if (info.deviconName) {
    urls.push(getDeviconVectorUrl(info.deviconName, info.deviconVariant || 'original'));
  }

  // Logo.dev (Tier 1 for corporations, providers, banks, institutions when configured)
  if (info.domain) {
    const logoDevUrl = getLogoDevUrl(info.domain, size);
    if (logoDevUrl) {
      urls.push(logoDevUrl);
    }
    urls.push(getUnavatarUrl(info.domain));
    urls.push(getGoogleFaviconUrl(info.domain, 128));
  }

  return urls;
}
