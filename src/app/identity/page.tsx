"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getMe, getProfile, getExperiences, getSkills, getProjects } from '@/lib/api';
import type { User, Identity, Experience, Skill, Project } from '@/lib/api';

export default function IdentityPage() {
  const [user, setUser] = useState<User | null>(null);
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [userData, profileData, expData, skillData, projData] = await Promise.all([
          getMe(),
          getProfile(),
          getExperiences(),
          getSkills(),
          getProjects(),
        ]);
        setUser(userData);
        setIdentity(profileData);
        setExperiences(expData);
        setSkills(skillData);
        setProjects(projData);
      } catch (err) {
        setError('Failed to load identity');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <InternalLayout title="Identity Dashboard" description="A detailed look at your professional presence and assets.">
        <div className="flex items-center justify-center h-96">
          <p className="font-title-md text-title-md text-on-surface-variant">Loading identity...</p>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Identity Dashboard" description="A detailed look at your professional presence and assets.">
        <div className="flex items-center justify-center h-96">
          <p className="font-title-md text-title-md text-error">{error}</p>
        </div>
      </InternalLayout>
    );
  }

  const initials = user?.full_name?.charAt(0)?.toUpperCase() ?? '?';

  return (
    <InternalLayout
      title="Identity Dashboard"
      description="A detailed look at your professional presence and assets."
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Profile Header Card */}
        <div className="col-span-1 md:col-span-12 bg-surface rounded-[3rem] p-8 md:p-12 border-2 border-primary flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="relative w-32 h-32 md:w-48 md:h-48 rounded-[3rem] border-2 border-primary overflow-hidden flex-shrink-0 bg-primary flex items-center justify-center">
            <span className="text-on-primary font-black text-6xl md:text-8xl select-none">{initials}</span>
          </div>
          <div className="flex-1 flex flex-col justify-center text-center md:text-left h-full">
            <div className="inline-flex items-center gap-2 mb-2 justify-center md:justify-start">
              <span className="w-3 h-3 bg-tertiary-fixed-dim rounded-full"></span>
              <span className="font-label-bold text-label-bold text-on-surface-variant uppercase tracking-widest">Active Deployment</span>
            </div>
            <h1 className="font-headline-xl text-headline-xl text-primary mb-2">{user?.full_name ?? 'Unknown'}</h1>
            <h2 className="font-title-md text-title-md text-on-surface-variant mb-6">{identity?.title ?? 'No title set'}</h2>
            <p className="font-body-lg text-body-lg max-w-2xl text-on-surface">
              {identity?.bio ?? 'No bio added yet.'}
            </p>
          </div>
          <div className="flex gap-4 mt-4 md:mt-0">
            <button className="bg-primary text-on-primary font-label-bold px-6 py-3 rounded-full border-2 border-primary hover:bg-surface-tint transition-colors uppercase tracking-widest">Connect</button>
            <button className="bg-surface text-primary font-label-bold px-6 py-3 rounded-full border-2 border-primary hover:bg-surface-variant transition-colors uppercase tracking-widest">Download Arc</button>
          </div>
        </div>

        {/* Left Column */}
        <div className="col-span-1 md:col-span-7 flex flex-col gap-6">
          {/* Professional Arc */}
          <div className="bg-surface rounded-xl p-8 border-2 border-primary">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-lg text-headline-lg text-primary">Professional Arc</h3>
              <span className="material-symbols-outlined text-outline">timeline</span>
            </div>
            {experiences.length > 0 ? (
              <div className="flex flex-col gap-6 relative">
                <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-outline-variant z-0"></div>
                {experiences.map((exp) => (
                  <div key={exp.id} className="flex gap-6 relative z-10">
                    <div className={`w-8 h-8 rounded-full border-2 ${exp.is_active ? 'border-primary bg-surface' : 'border-outline-variant bg-surface'} flex items-center justify-center flex-shrink-0 mt-1`}>
                      {exp.is_active && <div className="w-3 h-3 bg-primary rounded-full"></div>}
                    </div>
                    <div>
                      <h4 className="font-title-md text-title-md text-primary">{exp.title}</h4>
                      <p className="font-label-sm text-label-sm text-on-surface-variant mb-2">
                        {exp.company} {exp.start_date ? `• ${new Date(exp.start_date).getFullYear()}` : ''}{exp.end_date ? ` - ${new Date(exp.end_date).getFullYear()}` : exp.is_active ? ' - Present' : ''}
                      </p>
                      <p className="font-body-md text-body-md text-on-surface">{exp.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="font-body-md text-body-md text-on-surface-variant">No experiences added yet</p>
              </div>
            )}
          </div>

          {/* Key Deployments */}
          <div className="bg-surface rounded-xl p-8 border-2 border-primary">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-lg text-headline-lg text-primary">Key Deployments</h3>
              <button className="text-primary font-label-bold text-label-bold flex items-center gap-1 hover:underline uppercase tracking-widest">
                View All <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
            {projects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((project) => (
                  <div key={project.id} className="border-2 border-outline-variant rounded-2xl p-6 hover:border-primary transition-colors cursor-pointer group">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 bg-surface-container-highest rounded-xl flex items-center justify-center border-2 border-primary">
                        <span className="material-symbols-outlined text-primary">account_tree</span>
                      </div>
                      <span className={`font-label-sm text-label-sm px-2 py-1 rounded-full ${
                        project.status === 'active' ? 'bg-secondary-fixed text-on-secondary-fixed' : 'bg-surface-container-high text-on-surface'
                      }`}>{project.status}</span>
                    </div>
                    <h4 className="font-title-md text-title-md text-primary mb-2 group-hover:text-secondary transition-colors">{project.title}</h4>
                    <p className="font-body-md text-body-md text-on-surface-variant text-sm line-clamp-2">{project.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="font-body-md text-body-md text-on-surface-variant">No projects yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="col-span-1 md:col-span-5 flex flex-col gap-6">
          {/* Impact Velocity Chart */}
          <div className="bg-surface rounded-xl p-8 border-2 border-primary">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-lg text-headline-lg text-primary">Impact Velocity</h3>
              <span className="material-symbols-outlined text-outline">bar_chart</span>
            </div>
            <div className="h-48 flex items-end gap-3 pt-4 border-b-2 border-outline-variant pb-2 relative">
              {[30, 45, 60, 50, 85, 100].map((height, idx) => (
                <div
                  key={idx}
                  className={`w-1/6 rounded-t-lg border-x-2 border-t-2 transition-all ${
                    idx === 4 ? 'bg-secondary-fixed border-primary' :
                    idx === 5 ? 'bg-primary border-primary' :
                    'bg-surface-container-highest border-outline-variant'
                  }`}
                  style={{ height: `${height}%` }}
                >
                  {idx === 4 && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 font-label-bold text-label-bold bg-primary text-on-primary px-2 py-1 rounded shadow-sm">{"+85%"}</div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 px-2 text-on-surface-variant font-label-sm text-label-sm">
              <span>Q1</span><span>Q2</span><span>Q3</span><span>Q4</span><span>Q1</span><span className="text-primary font-bold">Now</span>
            </div>
          </div>

          {/* Technical Arsenal */}
          <div className="bg-surface rounded-xl p-8 border-2 border-primary">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-headline-lg text-headline-lg text-primary">Technical Arsenal</h3>
              <span className="material-symbols-outlined text-outline">build</span>
            </div>
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill.id}
                    className={`font-label-bold text-label-bold px-4 py-2 rounded-full border-2 border-primary ${
                      skill.level === 'expert' ? 'bg-secondary-fixed text-on-secondary-fixed' :
                      skill.level === 'advanced' ? 'bg-primary text-on-primary' :
                      'bg-surface text-on-surface'
                    }`}
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="font-body-md text-body-md text-on-surface-variant">No skills added yet</p>
              </div>
            )}
          </div>

          {/* Abstract Graphic */}
          <div className="flex-1 min-h-[150px] rounded-3xl border-2 border-primary bg-surface-container-lowest overflow-hidden relative">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #111 0, #111 1px, transparent 0, transparent 50%)', backgroundSize: '10px 10px' }}></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-headline-xl text-headline-xl text-outline-variant font-black tracking-widest opacity-20">KRONE</span>
            </div>
          </div>
        </div>
      </div>
    </InternalLayout>
  );
}
