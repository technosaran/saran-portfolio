'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { createPortal } from 'react-dom';
import { X, Cpu, ArrowUpRight } from 'lucide-react';
import { Skill } from '@/lib/neon/db';
import BrandLogo from './BrandLogo';

const SkillsOrbit3D = dynamic(() => import('./SkillsOrbit3D'), {
  ssr: false,
  loading: () => (
    <div
      className="w-full h-[480px] sm:h-[520px] md:h-[600px] lg:h-[680px] xl:h-[720px]"
      aria-hidden="true"
    />
  ),
});

export interface SkillItem {
  id: number | string;
  name: string;
  category: 'languages' | 'frameworks' | 'aiml' | 'cloud' | 'database' | 'fundamentals';
  categoryLabel: string;
  context: string;
  projects: string[];
  orbit: number; // 0: Matrix-only CS fundamentals, 1: Languages, 2: Frameworks, 3: AI/ML, 4: Cloud & Databases
  proficiency?: string;
  initialAngle: number;
}

export function cleanAndDeduplicateSkills(skills: Skill[]): Skill[] {
  const seen = new Set<string>();
  const cleaned: Skill[] = [];

  for (const skill of skills) {
    const raw = (skill.name || '').trim();
    if (!raw) continue;
    const key = raw.toLowerCase().replace(/[\s.\-_]/g, '');

    let canonicalName = raw;
    let canonicalKey = key;

    if (key === 'nextjs' || key === 'next') {
      canonicalName = 'Next.js';
      canonicalKey = 'nextjs';
    } else if (key === 'react' || key === 'reactjs') {
      canonicalName = 'React';
      canonicalKey = 'react';
    } else if (key === 'aws' || key === 'awscloud') {
      canonicalName = 'AWS';
      canonicalKey = 'aws';
    } else if (key === 'sql') {
      canonicalName = 'SQL';
      canonicalKey = 'sql';
    } else if (key === 'typescript') {
      canonicalName = 'TypeScript';
      canonicalKey = 'typescript';
    }

    if (seen.has(canonicalKey)) continue;
    seen.add(canonicalKey);

    const level =
      skill.level && skill.level.trim().toLowerCase() === 'expert'
        ? 'Proficient'
        : skill.level || 'Proficient';

    cleaned.push({
      ...skill,
      name: canonicalName,
      level,
    });
  }

  return cleaned;
}

export function groupSkillsByCategory(skills: SkillItem[]): Record<string, SkillItem[]> {
  const groups: Record<string, SkillItem[]> = {
    languages: [],
    frameworks: [],
    aiml: [],
    cloud: [],
    database: [],
    fundamentals: [],
  };

  skills.forEach((skill) => {
    const cat = skill.category || 'languages';
    if (!groups[cat]) {
      groups[cat] = [];
    }
    groups[cat].push(skill);
  });

  return groups;
}

const ORBIT_OFFSETS: Record<number, number> = {
  1: 12,
  2: 12,
  3: 10,
  4: 27,
};

// Curated technical knowledge catalog with rich production contexts
const DEFAULT_SKILLS_CATALOG: Omit<SkillItem, 'initialAngle'>[] = [
  // Orbit 1: Core Languages
  { id: 'python', name: 'Python', category: 'languages', categoryLabel: 'Programming Languages', context: 'PyTorch Deep Learning, OpenCV Computer Vision, SpaCy NLP pipelines', projects: ['Real-Time Object Detection', 'NER NLP Pipeline', 'IBM SkillsBuild'], orbit: 1, proficiency: 'Proficient' },
  { id: 'java', name: 'Java', category: 'languages', categoryLabel: 'Programming Languages', context: 'Algorithmic problem solving, Object-Oriented Architecture & Java Runtimes', projects: ['LeetCode Practice (Java)', 'Infosys Java Certification'], orbit: 1, proficiency: 'Proficient' },
  { id: 'typescript', name: 'TypeScript', category: 'languages', categoryLabel: 'Programming Languages', context: 'Type-safe full-stack engineering with Next.js 16, React 19 & Drizzle ORM', projects: ['arthaX Wealth Terminal', 'Portfolio Core'], orbit: 1, proficiency: 'Advanced' },
  { id: 'javascript', name: 'JavaScript', category: 'languages', categoryLabel: 'Programming Languages', context: 'Modern ESNext, asynchronous APIs, event loops & client DOM hydration', projects: ['arthaX Terminal', 'Web Microservices'], orbit: 1, proficiency: 'Advanced' },
  { id: 'sql', name: 'SQL', category: 'languages', categoryLabel: 'Programming Languages', context: 'Complex analytic queries, indexes, ACID transactions & schema normalization', projects: ['arthaX PostgreSQL Schema', 'LeetCode SQL Practice'], orbit: 1, proficiency: 'Advanced' },

  // Orbit 2: Frameworks & Web
  { id: 'react', name: 'React', category: 'frameworks', categoryLabel: 'Frameworks & Web', context: 'React 19 Server Components, custom hooks, concurrent rendering & state management', projects: ['arthaX Terminal', 'Developer Portfolio'], orbit: 2, proficiency: 'Proficient' },
  { id: 'nextjs', name: 'Next.js', category: 'frameworks', categoryLabel: 'Frameworks & Web', context: 'Turbopack, Server Components, Server Actions & App Router architecture', projects: ['arthaX Wealth Terminal', 'Developer Portfolio'], orbit: 2, proficiency: 'Proficient' },
  { id: 'nodejs', name: 'Node.js', category: 'frameworks', categoryLabel: 'Frameworks & Web', context: 'Asynchronous event runtimes, high-throughput microservices & streaming APIs', projects: ['Full-Stack Microservices'], orbit: 2, proficiency: 'Advanced' },
  { id: 'express', name: 'Express.js', category: 'frameworks', categoryLabel: 'Frameworks & Web', context: 'RESTful API endpoints, secure middleware chains & routing architecture', projects: ['Backend Microservices'], orbit: 2, proficiency: 'Advanced' },
  { id: 'tailwindcss', name: 'Tailwind CSS', category: 'frameworks', categoryLabel: 'Frameworks & Web', context: 'Tailwind CSS 4, modern utility design, responsive grids & tokens', projects: ['arthaX Terminal', 'Developer Portfolio'], orbit: 2, proficiency: 'Proficient' },
  { id: 'restapis', name: 'RESTful APIs', category: 'frameworks', categoryLabel: 'Frameworks & Web', context: 'Stateless resource modeling, Zod validation, rate limiting & HTTP caching', projects: ['Portfolio API Layer', 'arthaX'], orbit: 2, proficiency: 'Advanced' },
  { id: 'microservices', name: 'Microservices', category: 'frameworks', categoryLabel: 'Frameworks & Web', context: 'Decoupled service boundaries, containerized workers & resilient IPC', projects: ['Cloud Deployment Pipelines'], orbit: 2, proficiency: 'Proficient' },

  // Orbit 3: AI & Machine Learning
  { id: 'pytorch', name: 'PyTorch', category: 'aiml', categoryLabel: 'AI & Machine Learning', context: 'Deep neural network training, tensor math, autograd & computer vision architectures', projects: ['Real-Time Object Detection System'], orbit: 3, proficiency: 'Advanced' },
  { id: 'opencv', name: 'OpenCV', category: 'aiml', categoryLabel: 'AI & Machine Learning', context: 'Real-time video stream processing, edge detection & visual bounding boxes', projects: ['Real-Time Object Detection System'], orbit: 3, proficiency: 'Advanced' },
  { id: 'scikitlearn', name: 'Scikit-Learn', category: 'aiml', categoryLabel: 'AI & Machine Learning', context: 'Supervised classifiers, regression algorithms, hyperparameter tuning & evaluation', projects: ['IBM SkillsBuild Capstone', 'NER NLP Pipeline'], orbit: 3, proficiency: 'Advanced' },
  { id: 'spacy', name: 'SpaCy', category: 'aiml', categoryLabel: 'AI & Machine Learning', context: 'Named entity recognition, tokenization, sequence tagging & NLP pipeline parsing', projects: ['Named Entity Recognition System'], orbit: 3, proficiency: 'Advanced' },
  { id: 'pandas', name: 'Pandas', category: 'aiml', categoryLabel: 'AI & Machine Learning', context: 'Data cleaning, tabular transformations, dataframe analysis & feature engineering', projects: ['LeetCode Pandas Practice', 'ML Analytics'], orbit: 3, proficiency: 'Proficient' },
  { id: 'numpy', name: 'NumPy', category: 'aiml', categoryLabel: 'AI & Machine Learning', context: 'High-performance n-dimensional arrays, vector math, linear algebra & matrix operations', projects: ['Scientific Computing & PyTorch'], orbit: 3, proficiency: 'Advanced' },

  // Orbit 4: Cloud, DevOps & Databases
  { id: 'vercel', name: 'Vercel', category: 'cloud', categoryLabel: 'Cloud & DevOps', context: 'Zero-config edge deployment, serverless functions, fluid compute & CI/CD', projects: ['Portfolio Live Deployment', 'arthaX Production'], orbit: 4, proficiency: 'Proficient' },
  { id: 'render', name: 'Render', category: 'cloud', categoryLabel: 'Cloud & DevOps', context: 'Full-stack cloud hosting, background workers, automated git deployments & managed DBs', projects: ['Microservices Hosting', 'Backend Services'], orbit: 4, proficiency: 'Advanced' },
  { id: 'aws', name: 'AWS', category: 'cloud', categoryLabel: 'Cloud & DevOps', context: 'EC2 compute, S3 object storage, IAM role policies & secure cloud architecture', projects: ['CodTech Internship', 'Cloud Architecture'], orbit: 4, proficiency: 'Advanced' },
  { id: 'docker', name: 'Docker', category: 'cloud', categoryLabel: 'Cloud & DevOps', context: 'Containerized application packaging, multi-stage Dockerfiles & local dev orchestration', projects: ['CodTech Cloud Internship'], orbit: 4, proficiency: 'Advanced' },
  { id: 'devops', name: 'DevOps & CI/CD', category: 'cloud', categoryLabel: 'Cloud & DevOps', context: 'Automated testing workflows, GitHub Actions CI & repeatable cloud deployments', projects: ['Portfolio CI Pipeline', 'CodTech Internship'], orbit: 4, proficiency: 'Proficient' },
  { id: 'git', name: 'Git & GitHub', category: 'cloud', categoryLabel: 'Cloud & DevOps', context: 'Distributed version control, branch protection, CI/CD actions & team PR reviews', projects: ['GitHub @technosaran', 'arthaX'], orbit: 4, proficiency: 'Proficient' },
  { id: 'supabase', name: 'Supabase', category: 'database', categoryLabel: 'Databases & Storage', context: 'Row-Level Security (RLS) policies, PostgreSQL realtime & user authentication', projects: ['arthaX Wealth Terminal'], orbit: 4, proficiency: 'Advanced' },
  { id: 'postgresql', name: 'PostgreSQL', category: 'database', categoryLabel: 'Databases & Storage', context: 'Relational database schemas, B-tree indexes, transactions & ACID compliance', projects: ['arthaX Wealth Terminal', 'Neon Database'], orbit: 4, proficiency: 'Advanced' },
  { id: 'mongodb', name: 'MongoDB', category: 'database', categoryLabel: 'Databases & Storage', context: 'NoSQL document storage, flexible BSON schemas & aggregation pipelines', projects: ['Full-Stack Data Storage'], orbit: 4, proficiency: 'Proficient' },
  { id: 'neon', name: 'Neon', category: 'database', categoryLabel: 'Databases & Storage', context: 'Serverless Postgres with autoscaling, database branching & instant point-in-time restore', projects: ['Portfolio Live Database', 'arthaX Backend'], orbit: 4, proficiency: 'Advanced' },

  // Matrix-dedicated Core CS Fundamentals (keeps Orbital uncluttered)
  { id: 'dsa', name: 'Data Structures & Algorithms', category: 'fundamentals', categoryLabel: 'Core CS Fundamentals', context: 'Arrays, hash tables, two pointers, trees, graphs & complexity analysis', projects: ['LeetCode Practice', 'orion-algo'], orbit: 0, proficiency: 'Advanced' },
  { id: 'oop', name: 'OOP', category: 'fundamentals', categoryLabel: 'Core CS Fundamentals', context: 'Object-oriented modeling, SOLID design patterns, encapsulation & polymorphism in Java', projects: ['Java Software Systems'], orbit: 0, proficiency: 'Proficient' },
  { id: 'dbms', name: 'DBMS', category: 'fundamentals', categoryLabel: 'Core CS Fundamentals', context: 'Relational algebra, normalization (1NF–BCNF), indexing & ACID concurrency control', projects: ['arthaX Schema Design'], orbit: 0, proficiency: 'Advanced' },
  { id: 'os', name: 'Operating Systems', category: 'fundamentals', categoryLabel: 'Core CS Fundamentals', context: 'Process scheduling, memory management, deadlocks, threads & Linux environments', projects: ['Panimalar Engineering Core'], orbit: 0, proficiency: 'Proficient' },
  { id: 'networks', name: 'Computer Networks', category: 'fundamentals', categoryLabel: 'Core CS Fundamentals', context: 'TCP/IP, HTTP/HTTPS, DNS, TLS security & REST network architecture', projects: ['Full-Stack Production Networking'], orbit: 0, proficiency: 'Proficient' },
  { id: 'sdlc', name: 'Software Engineering (SDLC/Agile)', category: 'fundamentals', categoryLabel: 'Core CS Fundamentals', context: 'Iterative planning, automated testing with Vitest, code review & CI/CD', projects: ['arthaX', 'Portfolio Core'], orbit: 0, proficiency: 'Advanced' },
];

interface SkillsNucleusProps {
  skills?: Skill[];
}

export default function SkillsNucleus({ skills = [] }: SkillsNucleusProps) {
  const [viewMode, setViewMode] = useState<'orbital' | 'matrix'>('orbital');
  const [webglFailed, setWebglFailed] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const [hoveredSkill, setHoveredSkill] = useState<SkillItem | null>(null);

  const handleWebglFallback = useCallback(() => {
    setWebglFailed(true);
    setViewMode('matrix');
  }, []);

  // Close detail modal on Escape
  useEffect(() => {
    if (!selectedSkill) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSkill(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedSkill]);

  // Auto-select readable Matrix view on narrow mobile screens or when WebGL is unavailable
  useEffect(() => {
    const handleResize = () => {
      if (webglFailed || window.innerWidth < 640) {
        setViewMode('matrix');
      } else {
        setViewMode('orbital');
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [webglFailed]);

  // Map database skills into celestial orbital bodies with intelligent categorizations
  const allSkillsList: SkillItem[] = useMemo(() => {
    const dedupedSkills = cleanAndDeduplicateSkills(skills || []);
    if (dedupedSkills.length === 0) return [];

    const norm = (s: string) => s.toLowerCase().replace(/[\s.\-_]/g, '');

    const mapped = dedupedSkills.map((dbSkill) => {
      const dbNorm = norm(dbSkill.name);
      const catalogMatch = DEFAULT_SKILLS_CATALOG.find(
        (cat) =>
          norm(cat.name) === dbNorm ||
          (dbNorm === 'reactjs' && cat.id === 'react') ||
          (dbNorm === 'awscloud' && cat.id === 'aws')
      );

      if (catalogMatch) {
        return {
          ...catalogMatch,
          id: dbSkill.id,
          name: dbSkill.name,
          proficiency: dbSkill.level || catalogMatch.proficiency,
          initialAngle: 0,
        };
      }

      const nameLower = dbSkill.name.toLowerCase();
      const catLower = (dbSkill.category || '').toLowerCase();

      let orbit = 1;
      let category: SkillItem['category'] = 'languages';

      if (catLower.includes('fundamental')) {
        orbit = 0;
        category = 'fundamentals';
      } else if (
        nameLower.includes('python') ||
        nameLower.includes('java') ||
        nameLower.includes('type') ||
        nameLower.includes('script') ||
        nameLower.includes('sql') ||
        nameLower.includes('c++') ||
        nameLower.includes('rust') ||
        nameLower.includes('golang') ||
        catLower.includes('lang')
      ) {
        orbit = 1;
        category = 'languages';
      } else if (
        nameLower.includes('react') ||
        nameLower.includes('next') ||
        nameLower.includes('vue') ||
        nameLower.includes('angular') ||
        nameLower.includes('express') ||
        nameLower.includes('node') ||
        nameLower.includes('tailwind') ||
        nameLower.includes('api') ||
        nameLower.includes('microservice') ||
        catLower.includes('web') ||
        catLower.includes('framework')
      ) {
        orbit = 2;
        category = 'frameworks';
      } else if (
        nameLower.includes('torch') ||
        nameLower.includes('tensor') ||
        nameLower.includes('opencv') ||
        nameLower.includes('learn') ||
        nameLower.includes('spacy') ||
        nameLower.includes('pandas') ||
        nameLower.includes('numpy') ||
        catLower.includes('ai') ||
        catLower.includes('machine')
      ) {
        orbit = 3;
        category = 'aiml';
      } else if (
        nameLower.includes('dbms') ||
        nameLower.includes('database') ||
        nameLower.includes('postgre') ||
        nameLower.includes('mongo') ||
        nameLower.includes('neon') ||
        nameLower.includes('supabase') ||
        nameLower.includes('redis') ||
        catLower.includes('database') ||
        catLower.includes('storage')
      ) {
        orbit = 4;
        category = 'database';
      } else {
        orbit = 4;
        category = 'cloud';
      }

      return {
        id: dbSkill.id,
        name: dbSkill.name,
        category,
        categoryLabel: dbSkill.category || 'Technical Skill',
        context: `${dbSkill.name} (${dbSkill.level || 'Proficient'}).`,
        projects: ['Portfolio & Production Applications'],
        orbit,
        proficiency: dbSkill.level || 'Proficient',
        initialAngle: 0,
      };
    });

    const counts: { [orbit: number]: number } = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    mapped.forEach((s) => {
      counts[s.orbit] = (counts[s.orbit] || 0) + 1;
    });

    const orbitCurrentIndex: { [orbit: number]: number } = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    return mapped.map((skill) => {
      if (skill.orbit === 0) {
        return { ...skill, initialAngle: 0 };
      }

      const totalInOrbit = counts[skill.orbit] || 1;
      const idxInOrbit = orbitCurrentIndex[skill.orbit] || 0;
      orbitCurrentIndex[skill.orbit] = idxInOrbit + 1;

      const offset = ORBIT_OFFSETS[skill.orbit] ?? 12;
      const angle = (360 / totalInOrbit) * idxInOrbit + offset;

      return {
        ...skill,
        initialAngle: angle,
      };
    });
  }, [skills]);

  const orbitalSkills = useMemo(() => allSkillsList.filter((s) => s.orbit >= 1 && s.orbit <= 4), [allSkillsList]);

  // Grouped skills for the matrix view
  const groupedSkills = useMemo(() => {
    return groupSkillsByCategory(allSkillsList);
  }, [allSkillsList]);

  if (!skills || skills.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#262b3a] bg-[#0c0e14]/50 p-8 sm:p-12 text-center space-y-3">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-[#2b3142] bg-[#141722] text-zinc-400">
          <Cpu className="h-5 w-5 text-cyan-400" />
        </div>
        <h3 className="text-sm sm:text-base font-semibold text-zinc-200">No skills published yet</h3>
        <p className="text-xs text-zinc-400 max-w-md mx-auto">
          Technical stack items added in the admin portal will appear here automatically.
        </p>
      </div>
    );
  }

  const activeInspected = hoveredSkill || selectedSkill;
  const isOrbitPaused = selectedSkill !== null || hoveredSkill !== null;

  const categoryHeadings: Record<
    string,
    {
      title: string;
      shortLabel: string;
      color: string;
      dot: string;
      cardBorder: string;
      appliedText: string;
    }
  > = {
    languages: {
      title: 'Programming Languages',
      shortLabel: 'Languages',
      color: 'text-cyan-300',
      dot: 'bg-cyan-400',
      cardBorder: 'border-cyan-500/20 hover:border-cyan-400/50',
      appliedText: 'text-cyan-400',
    },
    frameworks: {
      title: 'Frameworks & Web Runtimes',
      shortLabel: 'Web & Frameworks',
      color: 'text-indigo-300',
      dot: 'bg-indigo-400',
      cardBorder: 'border-indigo-500/20 hover:border-indigo-400/50',
      appliedText: 'text-indigo-400',
    },
    aiml: {
      title: 'AI & Machine Learning',
      shortLabel: 'AI & ML',
      color: 'text-amber-300',
      dot: 'bg-amber-400',
      cardBorder: 'border-amber-500/20 hover:border-amber-400/50',
      appliedText: 'text-amber-400',
    },
    cloud: {
      title: 'Cloud Infrastructure & DevOps',
      shortLabel: 'Cloud & DevOps',
      color: 'text-violet-300',
      dot: 'bg-violet-400',
      cardBorder: 'border-violet-500/20 hover:border-violet-400/50',
      appliedText: 'text-violet-400',
    },
    database: {
      title: 'Databases & Storage',
      shortLabel: 'Databases',
      color: 'text-emerald-300',
      dot: 'bg-emerald-400',
      cardBorder: 'border-emerald-500/20 hover:border-emerald-400/50',
      appliedText: 'text-emerald-400',
    },
    fundamentals: {
      title: 'Core CS Fundamentals',
      shortLabel: 'CS Fundamentals',
      color: 'text-rose-300',
      dot: 'bg-rose-400',
      cardBorder: 'border-rose-500/20 hover:border-rose-400/50',
      appliedText: 'text-rose-400',
    },
  };

  return (
    <div className="relative isolate z-0 w-full flex flex-col items-center justify-center select-none">
      {/* MODE 1: THREE.JS 3D FLOATING ORBITAL VIEW */}
      {viewMode === 'orbital' && !webglFailed && (
        <div className="w-full overflow-visible">
          <SkillsOrbit3D
            skills={orbitalSkills}
            activeSkillName={activeInspected?.name ?? null}
            isPaused={isOrbitPaused}
            onHoverSkill={setHoveredSkill}
            onSelectSkill={setSelectedSkill}
            onWebglFallback={handleWebglFallback}
          />
        </div>
      )}

      {/* Accessible & crawlable semantic skill summary when orbital view is active */}
      {viewMode === 'orbital' && (
        <div className="sr-only">
          <h3>Complete Technical Skills Directory</h3>
          {Object.entries(groupedSkills)
            .filter(([, catSkills]) => catSkills.length > 0)
            .map(([catKey, catSkills]) => {
              const heading = categoryHeadings[catKey] || { title: catKey };
              return (
                <div key={`sr-${catKey}`}>
                  <h4>{heading.title}</h4>
                  <ul>
                    {catSkills.map((skill) => (
                      <li key={`sr-skill-${skill.id}`}>
                        {skill.name} ({skill.proficiency || 'Proficient'}): {skill.context}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
        </div>
      )}

      {/* MODE 2: COLORFUL SKILLS MATRIX VIEW */}
      {viewMode === 'matrix' && (
        <div className="w-full space-y-7 pt-1">
          {Object.entries(groupedSkills)
            .filter(([, catSkills]) => catSkills.length > 0)
            .map(([catKey, catSkills]) => {
              const heading = categoryHeadings[catKey] || {
                title: catKey,
                color: 'text-zinc-200',
                dot: 'bg-zinc-400',
                cardBorder: 'border-[#22293e] hover:border-zinc-500',
                appliedText: 'text-emerald-400',
              };
              return (
                <div key={catKey} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${heading.dot}`} aria-hidden="true" />
                    <span className={`text-xs font-mono font-semibold uppercase tracking-wider ${heading.color}`}>
                      {heading.title}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500">({catSkills.length})</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {catSkills.map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => setSelectedSkill(skill)}
                        className={`group text-left flex flex-col justify-between rounded-xl border bg-[#0e111b] card-bevel p-4 hover:bg-[#131726] transition-all cursor-pointer ${heading.cardBorder}`}
                      >
                        <div className="flex items-start justify-between gap-3 w-full">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <BrandLogo name={skill.name} size={26} badgeVariant="glass" showGlow />
                            <div className="min-w-0">
                              <h3 className="text-sm font-bold text-zinc-100 group-hover:text-white transition-colors truncate">
                                {skill.name}
                              </h3>
                              <span className="text-[10px] font-mono text-zinc-400 block">
                                {skill.proficiency || 'Advanced'}
                              </span>
                            </div>
                          </div>

                          <ArrowUpRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-zinc-200 transition-colors shrink-0" />
                        </div>

                        <p className="mt-2.5 text-xs text-zinc-400 leading-relaxed">
                          {skill.context}
                        </p>

                        {skill.projects && skill.projects.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-[#1c2235] flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 w-full">
                            <span className={`font-semibold shrink-0 ${heading.appliedText}`}>Used in:</span>
                            <span className="truncate">{skill.projects[0]}</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* SKILL DETAIL DOSSIER MODAL (Portaled to body above sticky navbar) */}
      {selectedSkill &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedSkill.name} skill dossier`}
            onClick={() => setSelectedSkill(null)}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl border border-[#262d40] bg-[#0c0e16] card-bevel p-4 sm:p-6 shadow-2xl max-h-[88vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <BrandLogo
                    name={selectedSkill.name}
                    size={46}
                    badgeVariant="glass"
                    showGlow
                    className="shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-semibold block truncate">
                      {selectedSkill.categoryLabel}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5 break-words">
                      {selectedSkill.name}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  aria-label="Close skill modal"
                  className="shrink-0 p-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-xs font-sans text-zinc-300">
                <div>
                  <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">
                    Practical Application &amp; Production Architecture
                  </span>
                  <p className="text-zinc-200 leading-relaxed bg-white/[0.02] border border-white/[0.06] rounded-xl p-3">
                    {selectedSkill.context}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">
                    Linked Projects &amp; Work
                  </span>
                  <div className="space-y-1.5">
                    {selectedSkill.projects.map((proj, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 text-zinc-200 bg-white/[0.02] border border-white/[0.06] rounded-lg px-3 py-2"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                        <span>{proj}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-zinc-400 border-t border-white/[0.06]">
                  <span>
                    Proficiency: <strong className="text-cyan-400">{selectedSkill.proficiency || 'Advanced'}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedSkill(null)}
                    className="px-4 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
