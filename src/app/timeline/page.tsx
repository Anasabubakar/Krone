"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import {
  getTimeline,
  getExperiences,
  deleteTimelineEvent,
} from '@/lib/api';
import type { TimelineEvent, Experience } from '@/lib/api';
import { SlidersHorizontalIcon, ActivityIcon, Trash2Icon } from '@animateicons/react/lucide';

const FILTER_CATEGORIES = ['All', 'Development', 'Leadership', 'Speaking'] as const;

function eventTypeBadgeColor(eventType: string): string {
  const lower = eventType.toLowerCase();
  if (lower === 'development') return 'bg-primary text-on-primary';
  if (lower === 'speaking') return 'bg-secondary text-on-primary border-2 border-primary';
  if (lower === 'leadership') return 'bg-tertiary-fixed-dim text-on-tertiary-fixed';
  return 'bg-surface-container-high text-primary border-2 border-primary';
}

function dotColor(eventType: string): string {
  const lower = eventType.toLowerCase();
  if (lower === 'development') return 'bg-tertiary-fixed';
  if (lower === 'speaking') return 'bg-secondary';
  if (lower === 'leadership') return 'bg-primary';
  return 'bg-outline-variant';
}

export default function TimelinePage() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('All');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const [timelineData, experienceData] = await Promise.all([
        getTimeline(),
        getExperiences(),
      ]);
      timelineData.sort(
        (a, b) => new Date(b.event_date).getTime() - new Date(a.event_date).getTime()
      );
      setEvents(timelineData);
      setExperiences(experienceData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load timeline');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      setError(null);
      await deleteTimelineEvent(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event');
    }
  }

  const filteredEvents =
    activeFilter === 'All'
      ? events
      : events.filter(
          (e) => e.event_type.toLowerCase() === activeFilter.toLowerCase()
        );

  // Group events by year
  const eventsByYear: Record<string, TimelineEvent[]> = {};
  for (const event of filteredEvents) {
    const year = new Date(event.event_date).getFullYear().toString();
    if (!eventsByYear[year]) eventsByYear[year] = [];
    eventsByYear[year].push(event);
  }
  const sortedYears = Object.keys(eventsByYear).sort((a, b) => Number(b) - Number(a));

  // Calculate years active from experiences
  function getYearsActive(): number {
    if (experiences.length === 0) return 0;
    const startDates = experiences.map((e) => new Date(e.start_date).getFullYear());
    const earliest = Math.min(...startDates);
    return new Date().getFullYear() - earliest;
  }

  if (loading) {
    return (
      <InternalLayout
        title="Career Timeline"
        description="A chronological record of professional milestones."
      >
        <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
          <p className="font-body-lg text-body-lg text-on-surface-variant">Loading timeline...</p>
        </div>
      </InternalLayout>
    );
  }

  if (error && events.length === 0) {
    return (
      <InternalLayout
        title="Career Timeline"
        description="A chronological record of professional milestones."
      >
        <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
          <p className="font-body-lg text-body-lg text-error">{error}</p>
        </div>
      </InternalLayout>
    );
  }

  return (
    <InternalLayout
      title="Career Timeline"
      description="A chronological record of professional milestones."
    >
      <div className="flex flex-col md:flex-row gap-gutter">
        {/* Left Column: Filters & Stats */}
        <div className="w-full md:w-1/3 flex flex-col gap-6 md:sticky md:top-20 h-fit">
          <div className="bg-surface rounded-xl border-2 border-primary p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="font-title-md text-title-md font-bold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">filter_list</span> Filters
            </h3>
            <div className="flex flex-col gap-4">
              <div>
                <label className="font-label-sm text-label-sm text-on-surface-variant mb-2 block">Category</label>
                <div className="flex flex-wrap gap-2">
                  {FILTER_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveFilter(cat)}
                      className={`px-4 py-1.5 rounded-full font-label-sm text-label-sm border-2 border-primary transition-colors ${
                        activeFilter === cat
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface text-primary hover:bg-surface-container-high'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface rounded-xl border-2 border-primary p-4 flex flex-col items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <span className="font-headline-lg text-headline-lg font-black">{events.length}</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Milestones</span>
            </div>
            <div className="bg-surface rounded-xl border-2 border-primary p-4 flex flex-col items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <span className="font-headline-lg text-headline-lg font-black">{getYearsActive()}</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Years Active</span>
            </div>
          </div>
        </div>

        {/* Right Column: The Timeline */}
        <div className="w-full md:w-2/3 relative pl-6 md:pl-12">
          {error && (
            <div className="bg-error/10 border-2 border-error rounded-xl p-4 mb-6">
              <p className="font-body-md text-body-md text-error">{error}</p>
            </div>
          )}

          {filteredEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <span className="material-symbols-outlined text-[48px] text-outline-variant mb-4">timeline</span>
              <p className="font-title-md text-title-md text-on-surface-variant text-center">
                No timeline events yet. Your career milestones will appear here.
              </p>
            </div>
          ) : (
            <>
              <div className="absolute left-0 md:left-4 top-0 bottom-0 w-1 bg-outline-variant rounded-full"></div>
              <div className="flex flex-col gap-12">
                {sortedYears.map((year) => (
                  <React.Fragment key={year}>
                    {/* Year Marker */}
                    <div className="relative">
                      <div className="absolute -left-6 md:-left-10 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full border-2 border-surface z-10"></div>
                      <h3 className="font-title-md text-title-md font-bold text-on-surface-variant bg-surface inline-block px-4 py-1 rounded-full border-2 border-outline-variant">
                        {year}
                      </h3>
                    </div>

                    {/* Events for this year */}
                    {eventsByYear[year].map((event) => (
                      <div key={event.id} className="relative group">
                        <div className={`absolute -left-[29px] md:-left-[45px] top-8 w-5 h-5 ${dotColor(event.event_type)} rounded-full border-2 border-primary z-10 group-hover:scale-125 transition-transform`}></div>
                        <div className="bg-surface rounded-2xl border-2 border-primary p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`${eventTypeBadgeColor(event.event_type)} px-3 py-1 rounded-full font-label-sm text-label-sm`}>
                                  {event.event_type}
                                </span>
                                <span className="text-on-surface-variant font-label-sm text-label-sm">
                                  {new Date(event.event_date).toLocaleDateString(undefined, {
                                    month: 'long',
                                    year: 'numeric',
                                  })}
                                </span>
                              </div>
                              <h4 className="font-headline-lg text-headline-lg md:text-[28px] font-bold text-primary leading-tight">
                                {event.title}
                              </h4>
                            </div>
                            <button
                              onClick={() => handleDelete(event.id)}
                              className="text-primary hover:text-error transition-colors"
                              title="Delete event"
                            >
                              <span className="material-symbols-outlined">delete</span>
                            </button>
                          </div>
                          <p className="font-body-md text-body-md text-on-surface">
                            {event.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </InternalLayout>
  );
}
