"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getSettings, getConnectors, type UserSettings, type ConnectorState } from '@/lib/api';

export default function SecurityPage() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [connectors, setConnectors] = useState<ConnectorState[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [toggles, setToggles] = useState({
    contextualMemory: true,
    locationIntelligence: false,
  });

  useEffect(() => {
    Promise.all([
      getSettings().catch(() => null),
      getConnectors().catch(() => [] as ConnectorState[]),
    ])
      .then(([s, c]) => {
        setSettings(s);
        setConnectors(c || []);

        // Parse preferences if available
        if (s?.preferences) {
          try {
            const prefs = JSON.parse(s.preferences);
            setToggles({
              contextualMemory: prefs.contextualMemory ?? true,
              locationIntelligence: prefs.locationIntelligence ?? false,
            });
          } catch {
            // Keep defaults
          }
        }
      })
      .catch((err) => setError(err.message || 'Failed to load security settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = (key: keyof typeof toggles) => {
    setToggles(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const connectedAppsCount = connectors.filter(c => c.status === 'connected').length;

  if (loading) {
    return (
      <InternalLayout title="Security & Privacy" description="Manage your data sharing, encryption status, and account access with absolute precision.">
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined animate-spin">progress_activity</span>
            <span className="text-body-lg">Loading security settings...</span>
          </div>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Security & Privacy" description="Manage your data sharing, encryption status, and account access with absolute precision.">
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

  return (
    <InternalLayout title="Security & Privacy" description="Manage your data sharing, encryption status, and account access with absolute precision.">
      <div className="flex flex-col gap-8">
        {/* Safety Status Hero */}
        <section className="bg-surface-container-lowest rounded-[3rem] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 rounded-full border-2 border-primary bg-on-tertiary-container/10 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-4xl text-on-tertiary-container" style={{ fontVariationSettings: "'FILL' 1" }}>shield_locked</span>
            </div>
            <div>
              <h2 className="text-headline-lg text-primary mb-2">System Secure</h2>
              <p className="text-body-md text-on-surface-variant max-w-md">
                {connectedAppsCount} connected app{connectedAppsCount !== 1 ? 's' : ''} authorized.
                {settings ? ' Settings loaded and active.' : ' Default settings active.'}
              </p>
            </div>
          </div>
          <button className="bg-surface px-6 py-3 font-label-bold text-label-bold border-2 border-primary flex items-center gap-2 hover:bg-surface-container-high transition-colors whitespace-nowrap">
            View Audit Log
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          {/* Your Data */}
          <section className="md:col-span-7 rounded-[3rem] p-8 border-2 border-primary flex flex-col gap-6 bg-surface-container-lowest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center justify-between border-b border-primary-fixed pb-4">
              <h3 className="font-title-md text-title-md text-primary flex items-center gap-2">
                <span className="material-symbols-outlined">database</span>
                Your Data
              </h3>
            </div>
            <div className="flex flex-col gap-4">
              {[
                { id: 'contextualMemory', label: 'Contextual Memory', desc: 'Allow Krone to learn from past decisions' },
                { id: 'locationIntelligence', label: 'Location Intelligence', desc: 'Required for logistical proactive alerts' },
              ].map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 rounded-3xl border-2 border-primary-fixed hover:border-primary transition-colors bg-surface">
                  <div>
                    <div className="font-label-bold text-label-bold text-primary">{item.label}</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant">{item.desc}</div>
                  </div>
                  <div
                    className="relative inline-block w-12 h-6 cursor-pointer"
                    onClick={() => handleToggle(item.id as keyof typeof toggles)}
                  >
                    <div className={`absolute inset-0 rounded-full transition-colors duration-200 border-2 border-primary ${toggles[item.id as keyof typeof toggles] ? 'bg-primary' : 'bg-surface-container-low'}`}></div>
                    <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white border-2 border-primary transition-transform duration-200 ${toggles[item.id as keyof typeof toggles] ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* API Keys Section */}
          <section className="md:col-span-5 rounded-[3rem] p-8 bg-surface-container-lowest border-2 border-primary flex flex-col justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>key</span>
                <h3 className="font-title-md text-title-md text-primary">API Keys</h3>
              </div>
              <p className="text-body-md text-on-surface-variant mb-6">API key management is not yet available. This section will allow you to generate and revoke API keys for third-party integrations.</p>
            </div>
            <button className="bg-surface text-primary px-6 py-3 font-label-bold text-label-bold rounded-full border-2 border-primary flex items-center justify-center gap-2 opacity-50 cursor-not-allowed" disabled>
              Coming Soon
            </button>
          </section>

          {/* Who can see what */}
          <section className="md:col-span-12 rounded-[3rem] p-8 border-2 border-primary bg-surface-container-lowest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center justify-between border-b border-primary-fixed pb-4 mb-6">
              <h3 className="font-title-md text-title-md text-primary flex items-center gap-2">
                <span className="material-symbols-outlined">visibility</span>
                Who can see what
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: "Connected Integrations", value: `${connectedAppsCount} Authorized App${connectedAppsCount !== 1 ? 's' : ''}`, icon: "api" },
                { label: "Total Connectors", value: `${connectors.length} Configured`, icon: "settings_input_component" },
                { label: "Public Profile", value: "Restricted Visibility", icon: "public" },
              ].map((item, idx) => (
                <div key={idx} className="p-6 rounded-3xl border-2 border-primary-fixed flex flex-col items-start gap-4 hover:border-primary transition-colors cursor-pointer group">
                  <div className="w-10 h-10 rounded-full border-2 border-primary flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                    <span className="material-symbols-outlined">{item.icon}</span>
                  </div>
                  <div>
                    <div className="font-label-bold text-label-bold text-primary mb-1">{item.label}</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </InternalLayout>
  );
}
