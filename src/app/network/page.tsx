"use client";

import React from 'react';
import Link from 'next/link';
import { InternalLayout } from '@/components/layout/InternalLayout';

export default function NetworkPage() {
  return (
    <InternalLayout
      title="Network Hub"
      description="Manage your professional connections and active references."
    >
      <div className="flex flex-col items-center justify-center py-20 gap-6">
        <div className="w-20 h-20 bg-surface-container-high text-on-surface-variant rounded-full flex items-center justify-center border-2 border-primary">
          <span className="material-symbols-outlined text-5xl">hub</span>
        </div>
        <div className="text-center max-w-lg">
          <h2 className="text-headline-lg text-primary mb-3">Your professional network will appear here</h2>
          <p className="text-body-lg text-on-surface-variant">
            Connect platforms to start mapping your network. Once connected, your mentors, collaborators, and references will be displayed here.
          </p>
        </div>
        <Link
          href="/connectors"
          className="mt-4 bg-primary text-on-primary font-label-bold text-label-bold py-4 px-8 rounded-full hover:bg-on-surface-variant transition-colors flex items-center gap-2 border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
        >
          <span className="material-symbols-outlined">link</span>
          Connect Platforms
        </Link>
      </div>
    </InternalLayout>
  );
}
