"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { getProjects, getProject, getMilestones, createProject, createMilestone } from '@/lib/api';
import type { Project, Milestone } from '@/lib/api';
import { ChevronRightIcon, FolderIcon, PlusIcon, CircleCheckIcon, ChartNetworkIcon, ActivityIcon, BookmarkIcon, EyeIcon, StarIcon, BookOpenIcon } from '@animateicons/react/lucide';

export default function ProjectWorkspacePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // New project form
  const [showNewProject, setShowNewProject] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [creatingProject, setCreatingProject] = useState(false);

  // New milestone form
  const [showNewMilestone, setShowNewMilestone] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msTag, setMsTag] = useState('');
  const [creatingMilestone, setCreatingMilestone] = useState(false);

  const loadMilestones = useCallback(async (projectId: string) => {
    try {
      const ms = await getMilestones(projectId);
      setMilestones(ms);
    } catch {
      setMilestones([]);
    }
  }, []);

  const selectProject = useCallback(async (project: Project) => {
    setSelectedProject(project);
    await loadMilestones(project.id);
  }, [loadMilestones]);

  useEffect(() => {
    async function load() {
      try {
        const ps = await getProjects();
        setProjects(ps);
        if (ps.length > 0) {
          const full = await getProject(ps[0].id);
          setSelectedProject(full);
          await loadMilestones(full.id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load projects');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [loadMilestones]);

  async function handleCreateProject() {
    if (!newTitle.trim()) return;
    setCreatingProject(true);
    try {
      const created = await createProject({ title: newTitle, description: newDesc });
      setProjects(prev => [...prev, created]);
      await selectProject(created);
      setShowNewProject(false);
      setNewTitle('');
      setNewDesc('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setCreatingProject(false);
    }
  }

  async function handleCreateMilestone() {
    if (!selectedProject || !msTitle.trim()) return;
    setCreatingMilestone(true);
    try {
      const created = await createMilestone(selectedProject.id, {
        title: msTitle,
        description: msDesc,
        tag: msTag || 'Milestone',
      });
      setMilestones(prev => [...prev, created]);
      setShowNewMilestone(false);
      setMsTitle('');
      setMsDesc('');
      setMsTag('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create milestone');
    } finally {
      setCreatingMilestone(false);
    }
  }

  async function handleProjectChange(projectId: string) {
    const project = projects.find(p => p.id === projectId);
    if (project) {
      const full = await getProject(projectId);
      await selectProject(full);
    }
  }

  function formatDate(dateStr: string) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-on-background font-body-md text-body-md px-4 md:px-10 py-12 flex items-center justify-center">
        <p className="text-on-surface-variant">Loading projects...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background text-on-background font-body-md text-body-md px-4 md:px-10 py-12 flex items-center justify-center">
        <p className="text-error">{error}</p>
      </div>
    );
  }

  // Empty state
  if (projects.length === 0 && !showNewProject) {
    return (
      <div className="min-h-screen bg-background text-on-background font-body-md text-body-md px-4 md:px-10 py-12 flex flex-col gap-12 max-w-container-max mx-auto w-full">
        <header className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <a
              href="/dashboard"
              className="flex items-center justify-center w-12 h-12 rounded-full border-2 border-primary bg-surface-container-lowest text-primary hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </a>
            <span className="font-label-bold text-label-bold uppercase text-on-surface-variant tracking-widest">Back to Dashboard</span>
          </div>
        </header>
        <div className="flex flex-col items-center justify-center py-24 gap-6">
          <span className="material-symbols-outlined text-6xl text-on-surface-variant">folder_open</span>
          <p className="text-title-md text-on-surface-variant text-center">No projects yet. Create your first project to get started.</p>
          <button
            onClick={() => setShowNewProject(true)}
            className="bg-primary text-on-primary font-label-bold text-label-bold px-8 py-3 rounded-full hover:bg-secondary transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined">add</span>
            New Project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-background font-body-md text-body-md px-4 md:px-10 py-12 flex flex-col gap-12 max-w-container-max mx-auto w-full">
      {/* Header Section */}
      <header className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <a
            href="/dashboard"
            className="flex items-center justify-center w-12 h-12 rounded-full border-2 border-primary bg-surface-container-lowest text-primary hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </a>
          <span className="font-label-bold text-label-bold uppercase text-on-surface-variant tracking-widest">Back to Dashboard</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            {/* Project selector */}
            <select
              className="appearance-none bg-transparent text-headline-xl text-primary font-bold focus:outline-none cursor-pointer"
              value={selectedProject?.id || ''}
              onChange={(e) => handleProjectChange(e.target.value)}
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
            {selectedProject?.description && (
              <p className="text-title-md text-on-surface-variant max-w-2xl">{selectedProject.description}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {selectedProject?.status && (
              <div className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-primary bg-tertiary-fixed text-on-tertiary-fixed">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                <span className="font-label-bold text-label-bold uppercase">{selectedProject.status}</span>
              </div>
            )}
            <button
              onClick={() => setShowNewProject(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-primary bg-surface-container-lowest text-primary hover:bg-surface-container-high transition-colors font-label-bold text-label-bold"
            >
              <span className="material-symbols-outlined">add</span>
              New Project
            </button>
          </div>
        </div>
      </header>

      {/* New Project Form */}
      {showNewProject && (
        <section className="bg-surface-container-lowest border-2 border-primary rounded-xl p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <h3 className="text-title-md text-primary font-bold mb-4">Create New Project</h3>
          <div className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Project title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-surface-container-low border-2 border-primary rounded-full px-6 py-3 font-body-md text-body-md text-primary focus:outline-none focus:ring-0 focus:bg-surface-container-highest transition-colors"
            />
            <textarea
              placeholder="Project description"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full bg-surface-container-low border-2 border-primary rounded-xl px-6 py-3 font-body-md text-body-md text-primary focus:outline-none focus:ring-0 focus:bg-surface-container-highest transition-colors resize-none h-24"
            />
            <div className="flex items-center gap-3">
              <button
                onClick={handleCreateProject}
                disabled={creatingProject || !newTitle.trim()}
                className="bg-primary text-on-primary font-label-bold text-label-bold px-8 py-3 rounded-full hover:bg-secondary transition-colors disabled:opacity-50"
              >
                {creatingProject ? 'Creating...' : 'Create Project'}
              </button>
              <button
                onClick={() => { setShowNewProject(false); setNewTitle(''); setNewDesc(''); }}
                className="text-primary font-label-bold text-label-bold px-6 py-3 rounded-full border-2 border-primary hover:bg-surface-container transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Bento Grid Layout */}
      {selectedProject && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          {/* Summary Section */}
          <section className="col-span-1 md:col-span-8 bg-surface-container-lowest border-2 border-primary rounded-xl p-8 md:p-12 flex flex-col gap-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-3 border-b-2 border-primary pb-4">
              <span className="material-symbols-outlined text-primary text-3xl">data_exploration</span>
              <h2 className="text-headline-lg text-primary">What this project is</h2>
            </div>
            <p className="text-body-lg text-on-surface leading-relaxed">
              {selectedProject.description || 'No description provided for this project.'}
            </p>
            <div className="mt-auto pt-6 flex flex-wrap gap-4">
              {selectedProject.start_date && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-full border-2 border-primary bg-surface-container-high">
                  <span className="material-symbols-outlined text-sm">calendar_month</span>
                  <span className="font-label-sm text-label-sm text-primary uppercase tracking-wide">Started: {formatDate(selectedProject.start_date)}</span>
                </div>
              )}
              {selectedProject.target_date && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-full border-2 border-primary bg-surface-container-high">
                  <span className="material-symbols-outlined text-sm">flag</span>
                  <span className="font-label-sm text-label-sm text-primary uppercase tracking-wide">Target: {formatDate(selectedProject.target_date)}</span>
                </div>
              )}
            </div>
          </section>

          {/* Status Card */}
          <section className="col-span-1 md:col-span-4 bg-surface-container-lowest border-2 border-primary rounded-xl p-8 flex flex-col gap-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-3 border-b-2 border-primary pb-4">
              <span className="material-symbols-outlined text-primary text-3xl">psychology</span>
              <h2 className="text-title-md text-primary">Project Details</h2>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="font-label-bold text-label-bold text-on-surface-variant">Status</span>
                <span className="px-5 py-2 rounded-full border-2 border-primary text-primary font-label-bold text-label-bold bg-surface-bright">
                  {selectedProject.status || 'Unknown'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-label-bold text-label-bold text-on-surface-variant">Milestones</span>
                <span className="px-5 py-2 rounded-full border-2 border-primary text-primary font-label-bold text-label-bold bg-surface-bright">
                  {milestones.filter(m => m.is_completed).length}/{milestones.length}
                </span>
              </div>
              {selectedProject.created_at && (
                <div className="flex justify-between items-center">
                  <span className="font-label-bold text-label-bold text-on-surface-variant">Created</span>
                  <span className="font-label-sm text-label-sm text-primary">{formatDate(selectedProject.created_at)}</span>
                </div>
              )}
            </div>
          </section>

          {/* Milestones Timeline */}
          <section className="col-span-1 md:col-span-7 bg-surface-container-lowest border-2 border-primary rounded-xl p-8 md:p-12 flex flex-col gap-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center justify-between border-b-2 border-primary pb-4">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-3xl">social_leaderboard</span>
                <h2 className="text-headline-lg text-primary">Milestones</h2>
              </div>
              <button
                onClick={() => setShowNewMilestone(true)}
                className="flex items-center gap-1 px-4 py-2 rounded-full border-2 border-primary text-primary hover:bg-surface-container-high transition-colors font-label-bold text-label-bold"
              >
                <span className="material-symbols-outlined text-sm">add</span>
                Add Milestone
              </button>
            </div>

            {/* New Milestone Form */}
            {showNewMilestone && (
              <div className="flex flex-col gap-3 p-4 border-2 border-primary rounded-xl bg-surface-container-low">
                <input
                  type="text"
                  placeholder="Milestone title"
                  value={msTitle}
                  onChange={(e) => setMsTitle(e.target.value)}
                  className="w-full bg-surface-container-lowest border-2 border-primary rounded-full px-6 py-2 font-body-md text-body-md text-primary focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Tag (e.g. Phase 1)"
                  value={msTag}
                  onChange={(e) => setMsTag(e.target.value)}
                  className="w-full bg-surface-container-lowest border-2 border-primary rounded-full px-6 py-2 font-body-md text-body-md text-primary focus:outline-none"
                />
                <textarea
                  placeholder="Description"
                  value={msDesc}
                  onChange={(e) => setMsDesc(e.target.value)}
                  className="w-full bg-surface-container-lowest border-2 border-primary rounded-xl px-6 py-2 font-body-md text-body-md text-primary focus:outline-none resize-none h-16"
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleCreateMilestone}
                    disabled={creatingMilestone || !msTitle.trim()}
                    className="bg-primary text-on-primary font-label-bold text-label-bold px-6 py-2 rounded-full hover:bg-secondary transition-colors disabled:opacity-50"
                  >
                    {creatingMilestone ? 'Adding...' : 'Add'}
                  </button>
                  <button
                    onClick={() => { setShowNewMilestone(false); setMsTitle(''); setMsDesc(''); setMsTag(''); }}
                    className="text-primary font-label-bold text-label-bold px-6 py-2 rounded-full border-2 border-primary hover:bg-surface-container transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {milestones.length === 0 ? (
              <p className="text-on-surface-variant text-center py-8">No milestones yet. Add one to track progress.</p>
            ) : (
              <div className="relative pl-6 border-l-2 border-primary flex flex-col gap-10">
                {milestones.map((milestone) => (
                  <div key={milestone.id} className="relative">
                    <div className={`absolute -left-[35px] top-0 w-4 h-4 rounded-full border-2 border-primary ${milestone.is_completed ? 'bg-primary' : 'bg-surface-container-lowest'}`}></div>
                    <div className="flex flex-col gap-2">
                      <span className="font-label-bold text-label-bold text-on-surface-variant uppercase tracking-wide">{milestone.tag}</span>
                      <h3 className={`text-title-md text-primary ${!milestone.is_completed ? 'opacity-60' : ''}`}>{milestone.title}</h3>
                      <p className={`text-body-md text-on-surface ${!milestone.is_completed ? 'opacity-60' : ''}`}>{milestone.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Info Panel */}
          <section className="col-span-1 md:col-span-5 flex flex-col gap-gutter">
            <div className="bg-surface-container-lowest border-2 border-primary rounded-xl p-8 flex flex-col gap-6 flex-1 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between border-b-2 border-primary pb-4">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-2xl">info</span>
                  <h2 className="text-title-md text-primary">Project Info</h2>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <span className="font-label-bold text-label-bold text-on-surface-variant uppercase tracking-wide">Title</span>
                  <p className="text-body-md text-primary font-medium">{selectedProject.title}</p>
                </div>
                {selectedProject.description && (
                  <div className="flex flex-col gap-1">
                    <span className="font-label-bold text-label-bold text-on-surface-variant uppercase tracking-wide">Description</span>
                    <p className="text-body-md text-on-surface">{selectedProject.description}</p>
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  <span className="font-label-bold text-label-bold text-on-surface-variant uppercase tracking-wide">Status</span>
                  <p className="text-body-md text-primary font-medium">{selectedProject.status || 'Not set'}</p>
                </div>
                {selectedProject.start_date && (
                  <div className="flex flex-col gap-1">
                    <span className="font-label-bold text-label-bold text-on-surface-variant uppercase tracking-wide">Start Date</span>
                    <p className="text-body-md text-on-surface">{formatDate(selectedProject.start_date)}</p>
                  </div>
                )}
                {selectedProject.target_date && (
                  <div className="flex flex-col gap-1">
                    <span className="font-label-bold text-label-bold text-on-surface-variant uppercase tracking-wide">Target Date</span>
                    <p className="text-body-md text-on-surface">{formatDate(selectedProject.target_date)}</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
