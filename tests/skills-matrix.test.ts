import { describe, it, expect } from 'vitest';
import { computeOrbitLayout, groupSkillsByCategory, SkillItem } from '@/components/SkillsNucleus';

function makeSkill(id: string, orbit: number): SkillItem {
  return {
    id,
    name: id,
    category: 'languages',
    categoryLabel: 'Programming Languages',
    context: 'Context',
    projects: ['Project'],
    orbit,
    initialAngle: 0,
  };
}

describe('groupSkillsByCategory', () => {
  it('groups skills into 5 distinct technical categories', () => {
    const mockSkills: SkillItem[] = [
      {
        id: 'python',
        name: 'Python',
        category: 'languages',
        categoryLabel: 'Programming Languages',
        context: 'AI and scripting',
        projects: ['Project 1'],
        orbit: 1,
        proficiency: 'Expert',
        initialAngle: 0,
      },
      {
        id: 'nextjs',
        name: 'Next.js',
        category: 'frameworks',
        categoryLabel: 'Frameworks & Web',
        context: 'Full-stack SSR',
        projects: ['arthaX'],
        orbit: 2,
        proficiency: 'Expert',
        initialAngle: 45,
      },
      {
        id: 'aws',
        name: 'AWS',
        category: 'cloud',
        categoryLabel: 'Cloud & DevOps',
        context: 'EC2 and S3',
        projects: ['Cloud Infra'],
        orbit: 3,
        proficiency: 'Advanced',
        initialAngle: 90,
      },
      {
        id: 'postgres',
        name: 'PostgreSQL',
        category: 'database',
        categoryLabel: 'Databases & Storage',
        context: 'Relational storage',
        projects: ['DB'],
        orbit: 4,
        proficiency: 'Advanced',
        initialAngle: 135,
      },
    ];

    const grouped = groupSkillsByCategory(mockSkills);
    expect(grouped['languages']).toBeDefined();
    expect(grouped['languages'].length).toBe(1);
    expect(grouped['frameworks']).toBeDefined();
    expect(grouped['frameworks'].length).toBe(1);
    expect(grouped['cloud']).toBeDefined();
    expect(grouped['database']).toBeDefined();
  });
});

describe('computeOrbitLayout', () => {
  it('compacts rings and skips empty orbits when fewer skills are present', () => {
    const skills = [
      makeSkill('ts', 1),
      makeSkill('js', 1),
      makeSkill('java', 1),
      makeSkill('sql', 1),
      makeSkill('react', 2),
      makeSkill('next', 2),
      makeSkill('mongo', 4),
      makeSkill('aws', 4),
      makeSkill('render', 4),
      makeSkill('supabase', 4),
      makeSkill('vercel', 4),
    ];

    const layout = computeOrbitLayout(skills);
    expect(layout.isCompact).toBe(true);
    expect(layout.activeOrbits).toEqual([1, 2, 4]);
    expect(layout.radii[3]).toBeUndefined();
    expect(layout.radii[4]).toBeLessThan(4.5);
    expect(layout.maxRadius).toBe(layout.radii[4]);
    expect(layout.heightClass).not.toContain('xl:h-[720px]');
  });

  it('uses the smallest height tier for tiny single-orbit skill sets', () => {
    const skills = [makeSkill('ts', 1), makeSkill('js', 1), makeSkill('python', 1)];
    const layout = computeOrbitLayout(skills);

    expect(layout.isCompact).toBe(true);
    expect(layout.activeOrbits).toEqual([1]);
    expect(layout.maxRadius).toBe(1.95);
    expect(layout.heightClass).toContain('h-[300px]');
  });

  it('uses full constellation sizing when all 4 orbits are populated with many skills', () => {
    const skills: SkillItem[] = [];
    for (let i = 0; i < 5; i++) {
      skills.push(makeSkill(`l${i}`, 1));
      skills.push(makeSkill(`f${i}`, 2));
      skills.push(makeSkill(`a${i}`, 3));
      skills.push(makeSkill(`c${i}`, 4));
    }

    const layout = computeOrbitLayout(skills);
    expect(layout.isCompact).toBe(false);
    expect(layout.activeOrbits).toEqual([1, 2, 3, 4]);
    expect(layout.maxRadius).toBeGreaterThan(6);
    expect(layout.heightClass).toContain('xl:h-[720px]');
  });
});
