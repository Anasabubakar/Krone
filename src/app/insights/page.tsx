"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getSkills, getProjects, getEvidence, type Skill, type Project, type Evidence } from '@/lib/api';

export default function InsightsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      getSkills().catch(() => [] as Skill[]),
      getProjects().catch(() => [] as Project[]),
      getEvidence().catch(() => [] as Evidence[]),
    ])
      .then(([s, p, e]) => {
        setSkills(s || []);
        setProjects(p || []);
        setEvidence(e || []);
      })
      .catch((err) => setError(err.message || 'Failed to load insights'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <InternalLayout title="Skill Analysis" description="Deep dive into your professional strengths and areas for growth.">
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined animate-spin">progress_activity</span>
            <span className="text-body-lg">Loading insights...</span>
          </div>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Skill Analysis" description="Deep dive into your professional strengths and areas for growth.">
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-16 h-16 bg-error-container text-on-error-container rounded-full flex items-center justify-center border-2 border-primary">
            <span className="material-symbols-outlined text-4xl">error</span>
          </div>
          <p className="text-body-lg text-error">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary text-on-primary font-label-bold text-label-bold py-3 px-6 rounded-full hover:bg-on-surface-variant transition-colors"
          >
            Retry
          </button>
        </div>
      </InternalLayout>
    );
  }

  const isEmpty = skills.length === 0 && projects.length === 0 && evidence.length === 0;

  if (isEmpty) {
    return (
      <InternalLayout title="Skill Analysis" description="Deep dive into your professional strengths and areas for growth.">
        <div className="flex flex-col items-center justify-center py-20 gap-6">
          <div className="w-16 h-16 bg-surface-container-high text-on-surface-variant rounded-full flex items-center justify-center border-2 border-primary">
            <span className="material-symbols-outlined text-4xl">insights</span>
          </div>
          <div className="text-center max-w-md">
            <h2 className="text-headline-lg text-primary mb-2">No data yet</h2>
            <p className="text-body-lg text-on-surface-variant">
              Add skills, projects, and evidence to see insights.
            </p>
          </div>
        </div>
      </InternalLayout>
    );
  }

  // Compute stats
  const skillsByLevel: Record<string, number> = {};
  skills.forEach((s) => {
    const level = s.level || 'unspecified';
    skillsByLevel[level] = (skillsByLevel[level] || 0) + 1;
  });

  const projectsByStatus: Record<string, number> = {};
  projects.forEach((p) => {
    const status = p.status || 'unknown';
    projectsByStatus[status] = (projectsByStatus[status] || 0) + 1;
  });

  const evidenceByStatus: Record<string, number> = {};
  evidence.forEach((e) => {
    const status = e.status || 'unknown';
    evidenceByStatus[status] = (evidenceByStatus[status] || 0) + 1;
  });

  // Top skill by success_rate
  const topSkill = skills.length > 0
    ? skills.reduce((best, s) => (s.success_rate > best.success_rate ? s : best), skills[0])
    : null;

  // Time investment bars
  const totalTimeInvestment = skills.reduce((sum, s) => sum + (s.time_investment || 0), 0);
  const skillBars = skills
    .filter((s) => s.time_investment > 0)
    .sort((a, b) => b.time_investment - a.time_investment)
    .slice(0, 5)
    .map((s) => ({
      label: s.name,
      value: totalTimeInvestment > 0 ? Math.round((s.time_investment / totalTimeInvestment) * 100) : 0,
    }));

  const barColors = ['bg-secondary', 'bg-primary', 'bg-outline', 'bg-tertiary-container', 'bg-secondary-container'];

  return (
    <InternalLayout title="Skill Analysis" description="Deep dive into your professional strengths and areas for growth.">
      <div className="mb-12">
        <h2 className="text-headline-xl text-primary mb-2">What you&apos;re best at</h2>
        <p className="text-body-lg text-on-surface-variant flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary">check_circle</span>
          Based on {projects.length} project{projects.length !== 1 ? 's' : ''} and {skills.length} skill{skills.length !== 1 ? 's' : ''} tracked.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Top Skill Focus */}
        <div className="md:col-span-8 bg-surface rounded-xl border-2 border-primary p-8 flex flex-col justify-between relative overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-secondary opacity-10 rounded-bl-full -mr-10 -mt-10 pointer-events-none"></div>
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container-high rounded-full border border-primary mb-6">
              <span className="material-symbols-outlined text-sm">trending_up</span>
              <span className="font-label-bold text-label-bold text-primary">Primary Strength</span>
            </div>
            <h3 className="text-headline-lg mb-4">{topSkill ? topSkill.name : 'No skills yet'}</h3>
            <p className="text-body-md text-on-surface-variant max-w-md">
              {topSkill
                ? `Your top skill by success rate. Level: ${topSkill.level || 'N/A'}.`
                : 'Add skills to see your primary strength highlighted here.'}
            </p>
          </div>
          <div className="mt-8 pt-8 border-t border-outline-variant flex items-end gap-8">
            <div>
              <span className="text-headline-xl text-secondary block">
                {topSkill ? `${Math.round(topSkill.success_rate)}%` : '--'}
              </span>
              <span className="text-label-sm text-outline uppercase tracking-wider">Success Rate</span>
            </div>
            <div>
              <span className="text-headline-xl text-primary block">{projects.length}</span>
              <span className="text-label-sm text-outline uppercase tracking-wider">Projects</span>
            </div>
            <div>
              <span className="text-headline-xl text-primary block">{evidence.length}</span>
              <span className="text-label-sm text-outline uppercase tracking-wider">Evidence</span>
            </div>
          </div>
        </div>

        {/* Skill Tags */}
        <div className="md:col-span-4 bg-surface rounded-xl border-2 border-primary p-8 flex flex-col shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <h4 className="text-title-md mb-6 border-b-2 border-primary pb-2 inline-block">Skills ({skills.length})</h4>
          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {skills.map((skill, idx) => (
                <span
                  key={skill.id}
                  className={`px-4 py-2 rounded-full font-label-bold text-label-bold ${
                    idx === 0 ? 'bg-primary text-on-primary' : 'bg-surface-container-high border-2 border-primary'
                  }`}
                >
                  {skill.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-body-md text-on-surface-variant">No skills added yet.</p>
          )}
        </div>

        {/* Stats Cards */}
        <div className="md:col-span-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Projects by Status */}
          <div className="bg-surface rounded-xl border-2 border-primary p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <h4 className="text-title-md mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">folder</span>
              Projects by Status
            </h4>
            {Object.keys(projectsByStatus).length > 0 ? (
              <div className="flex flex-col gap-2">
                {Object.entries(projectsByStatus).map(([status, count]) => (
                  <div key={status} className="flex justify-between items-center p-2 rounded-lg bg-surface-container-high">
                    <span className="font-label-bold text-label-bold capitalize">{status}</span>
                    <span className="font-headline-lg text-primary">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-body-md text-on-surface-variant">No projects yet.</p>
            )}
          </div>

          {/* Skills by Level */}
          <div className="bg-surface rounded-xl border-2 border-primary p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <h4 className="text-title-md mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">bar_chart</span>
              Skills by Level
            </h4>
            {Object.keys(skillsByLevel).length > 0 ? (
              <div className="flex flex-col gap-2">
                {Object.entries(skillsByLevel).map(([level, count]) => (
                  <div key={level} className="flex justify-between items-center p-2 rounded-lg bg-surface-container-high">
                    <span className="font-label-bold text-label-bold capitalize">{level}</span>
                    <span className="font-headline-lg text-primary">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-body-md text-on-surface-variant">No skills yet.</p>
            )}
          </div>

          {/* Evidence by Status */}
          <div className="bg-surface rounded-xl border-2 border-primary p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <h4 className="text-title-md mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">fact_check</span>
              Evidence by Status
            </h4>
            {Object.keys(evidenceByStatus).length > 0 ? (
              <div className="flex flex-col gap-2">
                {Object.entries(evidenceByStatus).map(([status, count]) => (
                  <div key={status} className="flex justify-between items-center p-2 rounded-lg bg-surface-container-high">
                    <span className="font-label-bold text-label-bold capitalize">{status}</span>
                    <span className="font-headline-lg text-primary">{count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-body-md text-on-surface-variant">No evidence yet.</p>
            )}
          </div>
        </div>

        {/* Time Investment Distribution */}
        {skillBars.length > 0 && (
          <div className="md:col-span-12 bg-surface rounded-xl border-2 border-primary p-8 mt-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <h4 className="text-title-md mb-8 flex items-center gap-2">
              <span className="material-symbols-outlined">pie_chart</span>
              Time Investment by Skill
            </h4>
            <div className="flex flex-col gap-6">
              {skillBars.map((bar, idx) => (
                <div key={bar.label}>
                  <div className="flex justify-between mb-2">
                    <span className="font-label-bold text-label-bold">{bar.label}</span>
                    <span className="font-label-bold text-label-bold">{bar.value}%</span>
                  </div>
                  <div className="h-4 w-full bg-surface-container-high rounded-full overflow-hidden border border-outline-variant">
                    <div
                      className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                      style={{ width: `${bar.value}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </InternalLayout>
  );
}
