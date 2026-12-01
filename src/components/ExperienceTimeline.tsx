'use client';

import React from 'react';
import { Experience, Profile } from '@/lib/neon/db';
import BrandLogo from './BrandLogo';
import { MapPin, Calendar } from 'lucide-react';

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

const COURSEWORK_PILLS = [
  'border-cyan-500/25 bg-cyan-500/10 text-cyan-200',
  'border-indigo-500/25 bg-indigo-500/10 text-indigo-200',
  'border-emerald-500/25 bg-emerald-500/10 text-emerald-200',
  'border-amber-500/25 bg-amber-500/10 text-amber-200',
  'border-violet-500/25 bg-violet-500/10 text-violet-200',
  'border-rose-500/25 bg-rose-500/10 text-rose-200',
];

export default function ExperienceTimeline({
  experience,
  profile,
  displayedCoursework,
}: ExperienceTimelineProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left: Internships Vertical Timeline */}
      <div className="lg:col-span-7 space-y-5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-300">
            Internships
          </h3>
        </div>

        {experience.length === 0 ? (
          <p className="text-sm text-zinc-400">No internship records published yet.</p>
        ) : (
          <div className="relative pl-6 space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-amber-400/70 before:via-cyan-400/50 before:to-transparent">
            {experience.map((exp, idx) => {
              const bullets = getFactualBullets(exp);
              const isAiRole = `${exp.role} ${exp.company}`.toLowerCase().includes('ai');
              const dotColor = idx === 0 ? 'bg-amber-400 ring-amber-400/25' : 'bg-cyan-400 ring-cyan-400/25';
              const companyTint = isAiRole ? 'text-amber-300' : 'text-cyan-300';
              const bulletColor = isAiRole ? 'bg-amber-400' : 'bg-cyan-400';

              return (
                <div key={exp.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-6 top-6 h-4 w-4 rounded-full border-2 border-[#08090f] ring-4 ${dotColor}`}
                  />

                  <div className="rounded-2xl border border-[#20273d] bg-[#0e111b] card-bevel p-5 space-y-3.5 hover:border-[#2d3756] transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <BrandLogo
                          name={exp.company}
                          size={38}
                          badgeVariant="glass"
                          showGlow
                          className="mt-0.5"
                        />
                        <div>
                          <h4 className="text-base font-bold text-white">{exp.role}</h4>
                          <p className={`text-sm font-medium mt-0.5 ${companyTint}`}>{exp.company}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-300 shrink-0">
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#252d44] bg-[#0a0c14] px-2.5 py-1">
                          <Calendar className="h-3 w-3 text-zinc-400" />
                          {exp.period}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#252d44] bg-[#0a0c14] px-2.5 py-1 text-zinc-400">
                          <MapPin className="h-3 w-3" />
                          {exp.location || 'Remote'}
                        </span>
                      </div>
                    </div>

                    {bullets.length > 0 && (
                      <ul className="space-y-2 text-sm text-zinc-300 leading-relaxed pt-1">
                        {bullets.map((item, itemIdx) => (
                          <li key={itemIdx} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`mt-2 h-1.5 w-1.5 rounded-full shrink-0 ${bulletColor}`}
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Education */}
      <div className="lg:col-span-5 space-y-5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-indigo-400" aria-hidden="true" />
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-indigo-300">
            Education
          </h3>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#222940] bg-gradient-to-b from-[#111525] to-[#0c0f19] card-bevel p-5 sm:p-6 space-y-5">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400"
          />

          <div className="flex items-start gap-3.5">
            <BrandLogo
              name={profile.college || 'Panimalar Engineering College'}
              size={42}
              badgeVariant="glass"
              showGlow
              className="mt-0.5"
            />
            <div>
              <h4 className="text-base font-bold text-white leading-snug">{profile.degree}</h4>
              <p className="text-sm text-indigo-300 font-medium mt-1">{profile.college}</p>
              <p className="text-xs text-zinc-400 font-mono mt-1.5">
                {profile.graduation_year} · {profile.location || 'Chennai, Tamil Nadu'}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1d2336] space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Core CS Coursework
            </p>
            <div className="flex flex-wrap gap-2">
              {displayedCoursework.map((course, idx) => (
                <span
                  key={course}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    COURSEWORK_PILLS[idx % COURSEWORK_PILLS.length]
                  }`}
                >
                  {course}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
