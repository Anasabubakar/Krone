"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getDashboard, getNotifications } from '@/lib/api';
import type { DashboardData, Notification } from '@/lib/api';
import { GitForkIcon, SettingsIcon, CircleCheckIcon, BaggageClaimIcon, SparklesIcon, BrainIcon, PlusIcon, ChevronUpIcon } from '@animateicons/react/lucide';

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [dashData, notifData] = await Promise.all([
          getDashboard(),
          getNotifications(),
        ]);
        setDashboard(dashData);
        setNotifications(notifData);
      } catch (err) {
        setError('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <InternalLayout title="Identity Overview" description="Comprehensive snapshot of your professional presence.">
        <div className="flex items-center justify-center h-96">
          <p className="font-title-md text-title-md text-on-surface-variant">Loading dashboard...</p>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Identity Overview" description="Comprehensive snapshot of your professional presence.">
        <div className="flex items-center justify-center h-96">
          <p className="font-title-md text-title-md text-error">{error}</p>
        </div>
      </InternalLayout>
    );
  }

  return (
    <InternalLayout
      title="Identity Overview"
      description="Comprehensive snapshot of your professional presence."
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter">
        {/* Left Column: Metrics & Intelligence */}
        <div className="xl:col-span-8 flex flex-col gap-gutter">
          {/* Metrics Bento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
            {/* Total Projects Card */}
            <div className="bg-surface rounded-xl p-6 border-2 border-primary flex flex-col justify-between h-48 hover:-translate-y-1 transition-transform cursor-pointer">
              <div className="flex justify-between items-start">
                <h3 className="font-title-md text-title-md text-primary">Total Projects</h3>
                <GitForkIcon size={20} className="text-on-surface-variant" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-xl text-headline-xl text-primary tracking-tighter">{dashboard?.total_projects ?? 0}</span>
              </div>
            </div>
            {/* Total Skills Card */}
            <div className="bg-surface rounded-xl p-6 border-2 border-primary flex flex-col justify-between h-48 hover:-translate-y-1 transition-transform cursor-pointer">
              <div className="flex justify-between items-start">
                <h3 className="font-title-md text-title-md text-primary">Total Skills</h3>
                <span className="material-symbols-outlined text-on-surface-variant">build</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-xl text-headline-xl text-primary tracking-tighter">{dashboard?.total_skills ?? 0}</span>
              </div>
            </div>
            {/* Total Evidence Card */}
            <div className="bg-surface rounded-xl p-6 border-2 border-primary flex flex-col justify-between h-48 hover:-translate-y-1 transition-transform cursor-pointer">
              <div className="flex justify-between items-start">
                <h3 className="font-title-md text-title-md text-primary">Total Evidence</h3>
                <span className="material-symbols-outlined text-on-surface-variant">verified</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-xl text-headline-xl text-primary tracking-tighter">{dashboard?.total_evidence ?? 0}</span>
              </div>
            </div>
            {/* Active Experiences Card */}
            <div className="bg-surface rounded-xl p-6 border-2 border-primary flex flex-col justify-between h-48 hover:-translate-y-1 transition-transform cursor-pointer">
              <div className="flex justify-between items-start">
                <h3 className="font-title-md text-title-md text-primary">Active Experiences</h3>
                <span className="material-symbols-outlined text-on-surface-variant">work</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-xl text-headline-xl text-primary tracking-tighter">{dashboard?.active_experiences ?? 0}</span>
              </div>
            </div>
          </div>

          {/* Intelligence Feed */}
          <div>
            <h3 className="font-title-md text-title-md text-primary mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              Intelligence Feed
            </h3>
            <div className="space-y-4">
              {dashboard?.recent_events && dashboard.recent_events.length > 0 ? (
                dashboard.recent_events.map((event) => (
                  <div key={event.id} className="bg-surface rounded-xl p-5 border-2 border-primary flex gap-4 items-start hover:bg-surface-container-low transition-colors cursor-pointer">
                    <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-on-secondary-fixed">auto_awesome</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-title-md text-title-md text-primary">{event.title}</h4>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-1">{event.description}</p>
                      <p className="font-label-sm text-label-sm text-outline mt-2">{event.event_type}</p>
                    </div>
                    <span className="font-label-sm text-label-sm text-outline">
                      {new Date(event.event_date).toLocaleDateString()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="bg-surface rounded-xl p-8 border-2 border-outline-variant text-center">
                  <p className="font-body-md text-body-md text-on-surface-variant">No recent activity yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Agent Context */}
        <div className="xl:col-span-4 flex flex-col h-full">
          <div className="bg-surface rounded-xl p-6 border-2 border-primary h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-title-md text-title-md text-primary">Agent Context</h3>
              <span className="material-symbols-outlined text-on-surface-variant">memory</span>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
              <div className="relative w-32 h-32 mb-6">
                <div className="absolute inset-0 bg-tertiary-fixed-dim rounded-full animate-ping opacity-20"></div>
                <div className="absolute inset-2 bg-background rounded-full border-2 border-primary flex items-center justify-center z-10">
                  <div className="w-16 h-16 bg-primary rounded-full animate-pulse" />
                </div>
              </div>
              <h4 className="font-title-md text-title-md text-primary">Krone</h4>
              <span className="font-label-bold text-label-bold text-on-tertiary-container bg-tertiary-fixed-dim bg-opacity-20 px-3 py-1 rounded-full inline-block mt-2">Active</span>
              <p className="font-body-md text-body-md text-on-surface-variant mt-6">
                Analyzing inbound communications and contextualizing your recent professional outputs.
              </p>
            </div>
            <div className="mt-auto pt-6 border-t border-outline-variant w-full">
              <div className="flex justify-between items-center text-label-sm font-label-sm text-on-surface-variant mb-2">
                <span>Memory Sync</span>
                <span>Just now</span>
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div className="bg-primary w-full h-full rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Conversation Box (Sticky Bottom) */}
      <Link href="/conversation" className="block">
        <div className="fixed bottom-0 md:bottom-6 left-0 md:left-[280px] right-0 md:right-6 z-40 p-4 md:p-0">
          <div className="max-w-3xl mx-auto bg-surface rounded-full border-2 border-primary p-2 flex items-center gap-2 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary">add</span>
            </div>
            <span className="flex-1 bg-transparent text-body-md px-4 font-body-md text-on-surface-variant">
              Instruct Krone regarding your identity...
            </span>
            <div className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>arrow_upward</span>
            </div>
          </div>
        </div>
      </Link>
    </InternalLayout>
  );
}
