"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getDashboard, type DashboardData } from '@/lib/api';

export default function HighlightsPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDashboard()
      .then((data) => setDashboard(data))
      .catch((err) => setError(err.message || 'Failed to load highlights'))
      .finally(() => setLoading(false));
  }, []);

  const recentEvents = dashboard?.recent_events || [];

  const eventIcon = (type: string) => {
    switch (type) {
      case 'milestone': return 'flag';
      case 'project': return 'merge';
      case 'evidence': return 'verified';
      case 'skill': return 'trending_up';
      case 'experience': return 'work';
      default: return 'check_circle';
    }
  };

  const eventColor = (type: string) => {
    switch (type) {
      case 'milestone': return 'bg-secondary-container text-on-secondary-container';
      case 'project': return 'bg-tertiary-container text-on-tertiary-container';
      default: return 'bg-surface-variant text-on-surface';
    }
  };

  if (loading) {
    return (
      <InternalLayout title="Highlights" description="Your recent achievements and milestones.">
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined animate-spin">progress_activity</span>
            <span className="text-body-lg">Loading highlights...</span>
          </div>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Highlights" description="Your recent achievements and milestones.">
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

  if (recentEvents.length === 0) {
    return (
      <InternalLayout title="Highlights" description="Your recent achievements and milestones.">
        <div className="flex flex-col items-center justify-center py-20 gap-6">
          <div className="w-16 h-16 bg-surface-container-high text-on-surface-variant rounded-full flex items-center justify-center border-2 border-primary">
            <span className="material-symbols-outlined text-4xl">workspace_premium</span>
          </div>
          <div className="text-center max-w-md">
            <h2 className="text-headline-lg text-primary mb-2">No highlights yet</h2>
            <p className="text-body-lg text-on-surface-variant">
              Your achievements will appear here as you add evidence and milestones.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="bg-primary text-on-primary font-label-bold text-label-bold py-4 px-8 rounded-full hover:bg-on-surface-variant transition-colors flex items-center gap-2"
          >
            Go to Dashboard
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </div>
      </InternalLayout>
    );
  }

  return (
    <InternalLayout title="Highlights" description="Your recent achievements and milestones.">
      <div className="w-full max-w-2xl mx-auto flex flex-col gap-8">
        {/* Header Section */}
        <header className="flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 bg-primary text-on-primary rounded-full flex items-center justify-center border-2 border-primary">
            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
          </div>
          <h1 className="text-headline-xl text-primary font-black tracking-tighter">Great work.</h1>
          <p className="text-title-md text-on-surface-variant max-w-md">
            Here are your recent achievements. Keep the momentum going.
          </p>
        </header>

        {/* Events List */}
        <section className="flex flex-col gap-4 w-full">
          {recentEvents.map((event) => (
            <div key={event.id} className="bg-surface-container-lowest rounded-xl p-6 border-2 border-primary flex items-start gap-4 transform hover:-translate-y-1 transition-transform duration-200 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${eventColor(event.event_type)}`}>
                <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{eventIcon(event.event_type)}</span>
              </div>
              <div>
                <h3 className="text-title-md text-primary">{event.title}</h3>
                <p className="text-body-md text-on-surface-variant mt-1">{event.description}</p>
                <p className="text-label-sm text-outline mt-2">
                  {new Date(event.event_date).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* Actions */}
        <footer className="flex justify-center mt-8">
          <Link
            href="/dashboard"
            className="bg-primary text-on-primary font-label-bold text-label-bold py-4 px-8 rounded-full hover:bg-on-surface-variant transition-colors flex items-center gap-2"
          >
            Continue to Dashboard
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </footer>
      </div>
    </InternalLayout>
  );
}
