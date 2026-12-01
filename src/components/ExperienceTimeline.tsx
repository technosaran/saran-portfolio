'use client';

import React from 'react';
import { Experience, Profile } from '@/lib/neon/db';

interface ExperienceTimelineProps {
  experience: Experience[];
  profile: Profile;
  displayedCoursework: string[];
}

function getFactualBullets(exp: Experience): string[] {
  const haystack = `${exp.intern_id} ${exp.company} ${exp.role}`.toLowerCase();

  if (haystack.includes('edunet') || haystack.includes('ibm')) {
    return [
      'Built classification and regression workflows in Python using Scikit-Learn during a 6-week IBM SkillsBuild program.',
      'Completed an applied ML capstone covering dataset cleaning, feature preparation, and model evaluation.',
    ];
  }

  if (haystack.includes('codtech')) {
    return [
      'Containerized sample web applications with Docker and practiced deploying workloads on AWS.',
      'Worked through deployment configuration, basic access controls, and environment setup workflows.',
    ];
  }

  return exp.description || [];
}

export default function ExperienceTimeline({
  experience,
  profile,
  displayedCoursework,
}: ExperienceTimelineProps) {
  return (
    <div className="space-y-10 border-t border-[#1e222d] pt-7">
      {/* Internships */}
      <div className="space-y-6">
        <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Internships
        </h3>

        {experience.length === 0 ? (
          <p className="text-sm text-zinc-400">No internship records published yet.</p>
        ) : (
          <div className="divide-y divide-[#1a1e28]">
            {experience.map((exp, idx) => {
              const bullets = getFactualBullets(exp);
              return (
                <div key={exp.id} className={idx === 0 ? 'pb-6' : 'py-6 last:pb-0'}>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                      <h4 className="text-base font-semibold text-zinc-100">{exp.role}</h4>
                      <p className="text-sm text-emerald-400/90 mt-0.5">{exp.company}</p>
                    </div>
                    <div className="text-xs text-zinc-400 font-mono shrink-0">
                      {exp.period} · {exp.location || 'Remote'}
                    </div>
                  </div>

                  {bullets.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-sm text-zinc-300 leading-relaxed max-w-2xl">
                      {bullets.map((item, itemIdx) => (
                        <li key={itemIdx} className="flex items-start gap-2.5">
                          <span className="text-zinc-500 mt-0.5 shrink-0">-</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Education */}
      <div className="border-t border-[#1e222d] pt-7 space-y-3 max-w-2xl">
        <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Education
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
          <div>
            <h4 className="text-base font-semibold text-zinc-100">{profile.degree}</h4>
            <p className="text-sm text-zinc-300 mt-0.5">{profile.college}</p>
          </div>
          <div className="text-xs text-zinc-400 font-mono shrink-0">
            {profile.graduation_year} · {profile.location || 'Chennai, Tamil Nadu'}
          </div>
        </div>

        <p className="text-sm text-zinc-400 leading-relaxed">
          <span className="text-zinc-300 font-medium">Relevant coursework: </span>
          {displayedCoursework.join(', ')}.
        </p>
      </div>
    </div>
  );
}
