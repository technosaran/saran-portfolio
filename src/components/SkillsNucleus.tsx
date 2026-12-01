'use client';

import React, { useMemo } from 'react';
import { Skill } from '@/lib/neon/db';

export interface SkillItem {
  id: number | string;
  name: string;
  category: 'languages' | 'frameworks' | 'aiml' | 'cloud' | 'database' | 'fundamentals';
  categoryLabel: string;
  context: string;
  projects: string[];
  orbit: number;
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

    cleaned.push({
      ...skill,
      name: canonicalName,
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

type GroupKey = 'languages' | 'frontend' | 'backend' | 'databases' | 'aiml' | 'tools';

interface SkillGroupConfig {
  key: GroupKey;
  title: string;
  defaults: string[];
}

const SKILL_GROUPS: SkillGroupConfig[] = [
  {
    key: 'languages',
    title: 'Programming Languages',
    defaults: ['Java', 'Python', 'TypeScript', 'JavaScript', 'SQL'],
  },
  {
    key: 'frontend',
    title: 'Frontend Development',
    defaults: ['React', 'Next.js', 'Tailwind CSS', 'HTML & CSS'],
  },
  {
    key: 'backend',
    title: 'Backend Development',
    defaults: ['Node.js', 'Express.js', 'RESTful APIs', 'Microservices'],
  },
  {
    key: 'databases',
    title: 'Databases',
    defaults: ['PostgreSQL', 'Neon', 'Supabase', 'MongoDB'],
  },
  {
    key: 'aiml',
    title: 'AI & Machine Learning',
    defaults: ['PyTorch', 'OpenCV', 'Scikit-Learn', 'SpaCy', 'Pandas', 'NumPy'],
  },
  {
    key: 'tools',
    title: 'Developer Tools & Cloud',
    defaults: ['Git & GitHub', 'Docker', 'AWS', 'Vercel', 'Render'],
  },
];

function classifySkillGroup(skill: Skill): GroupKey | null {
  const name = skill.name.toLowerCase();
  const cat = (skill.category || '').toLowerCase();

  if (
    cat.includes('fundamental') ||
    name.includes('data structures') ||
    name === 'oop' ||
    name === 'dbms' ||
    name.includes('operating systems') ||
    name.includes('computer networks') ||
    name.includes('software engineering')
  ) {
    return null;
  }

  if (
    cat.includes('language') ||
    ['java', 'python', 'typescript', 'javascript', 'sql', 'c', 'c++'].includes(name)
  ) {
    return 'languages';
  }

  if (
    name.includes('react') ||
    name.includes('next') ||
    name.includes('tailwind') ||
    name.includes('html') ||
    name.includes('css')
  ) {
    return 'frontend';
  }

  if (
    name.includes('node') ||
    name.includes('express') ||
    name.includes('rest') ||
    name.includes('microservice') ||
    name.includes('api') ||
    name.includes('spring')
  ) {
    return 'backend';
  }

  if (
    name.includes('postgres') ||
    name.includes('supabase') ||
    name.includes('mongodb') ||
    name.includes('neon') ||
    name.includes('mysql') ||
    name.includes('redis')
  ) {
    return 'databases';
  }

  if (
    name.includes('pytorch') ||
    name.includes('opencv') ||
    name.includes('scikit') ||
    name.includes('spacy') ||
    name.includes('pandas') ||
    name.includes('numpy') ||
    name.includes('tensorflow') ||
    cat.includes('ai')
  ) {
    return 'aiml';
  }

  return 'tools';
}

interface SkillsNucleusProps {
  skills?: Skill[];
}

export default function SkillsNucleus({ skills = [] }: SkillsNucleusProps) {
  const grouped = useMemo(() => {
    const cleaned = cleanAndDeduplicateSkills(skills);
    const buckets: Record<GroupKey, string[]> = {
      languages: [],
      frontend: [],
      backend: [],
      databases: [],
      aiml: [],
      tools: [],
    };

    if (cleaned.length === 0) {
      SKILL_GROUPS.forEach((g) => {
        buckets[g.key] = [...g.defaults];
      });
      return buckets;
    }

    for (const skill of cleaned) {
      const target = classifySkillGroup(skill);
      if (target) {
        buckets[target].push(skill.name);
      }
    }

    SKILL_GROUPS.forEach((g) => {
      if (buckets[g.key].length === 0) {
        buckets[g.key] = [...g.defaults];
      }
    });

    return buckets;
  }, [skills]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7 border-t border-[#1e222d] pt-7">
      {SKILL_GROUPS.map((group) => (
        <div key={group.key} className="space-y-2">
          <h3 className="text-sm font-semibold text-zinc-100">{group.title}</h3>
          <ul className="space-y-1 text-sm text-zinc-400">
            {grouped[group.key].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
