"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getSettings, updateSettings, type UserSettings } from '@/lib/api';

interface AutomationPrefs {
  mode: 'manual' | 'assisted' | 'autonomous';
  rules: { title: string; desc: string; mode: string; icon: string }[];
}

const defaultPrefs: AutomationPrefs = {
  mode: 'assisted',
  rules: [],
};

export default function AutomationPage() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [prefs, setPrefs] = useState<AutomationPrefs>(defaultPrefs);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings()
      .then((data) => {
        setSettings(data);
        if (data?.preferences) {
          try {
            const parsed = JSON.parse(data.preferences);
            setPrefs({
              mode: parsed.automationMode || parsed.mode || 'assisted',
              rules: parsed.automationRules || parsed.rules || [],
            });
          } catch {
            // Keep defaults
          }
        }
      })
      .catch((err) => setError(err.message || 'Failed to load automation settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleModeChange = async (newMode: 'manual' | 'assisted' | 'autonomous') => {
    setPrefs(prev => ({ ...prev, mode: newMode }));

    if (settings) {
      setSaving(true);
      try {
        let existingPrefs: Record<string, unknown> = {};
        if (settings.preferences) {
          try { existingPrefs = JSON.parse(settings.preferences); } catch { /* ignore */ }
        }
        const updated = { ...existingPrefs, automationMode: newMode };
        await updateSettings(JSON.stringify(updated));
      } catch {
        // Silently handle
      } finally {
        setSaving(false);
      }
    }
  };

  if (loading) {
    return (
      <InternalLayout title="Automation Center" description="Configure the operational autonomy of your Chief of Staff.">
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined animate-spin">progress_activity</span>
            <span className="text-body-lg">Loading automation settings...</span>
          </div>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Automation Center" description="Configure the operational autonomy of your Chief of Staff.">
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

  const mode = prefs.mode;
  const rules = prefs.rules || [];

  return (
    <InternalLayout
      title="Automation Center"
      description="Configure the operational autonomy of your Chief of Staff. Select the mode that aligns with your current strategic requirements."
    >
      <div className="flex flex-col gap-16">
        {/* Saving indicator */}
        {saving && (
          <div className="fixed top-4 right-4 bg-primary text-on-primary px-4 py-2 rounded-full font-label-bold text-label-bold flex items-center gap-2 z-50 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
            Saving...
          </div>
        )}

        {/* Autonomy Modes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Manual */}
          <div
            className={`bg-surface-container-lowest border-2 border-primary rounded-[3rem] p-8 flex flex-col items-center text-center cursor-pointer transition-all duration-300 group ${mode === 'manual' ? 'ring-4 ring-primary ring-offset-4' : 'hover:bg-surface-container-low'}`}
            onClick={() => handleModeChange('manual')}
          >
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 border-2 border-primary transition-colors ${mode === 'manual' ? 'bg-primary text-on-primary' : 'bg-surface-container group-hover:bg-primary group-hover:text-on-primary'}`}>
              <span className="material-symbols-outlined text-3xl">back_hand</span>
            </div>
            <h3 className="text-title-md text-primary mb-2">Manual</h3>
            <p className="text-body-md text-on-surface-variant mb-6 px-4">Krone drafts responses and plans but requires explicit approval before execution.</p>
            <div className="mt-auto w-full h-2 rounded-full bg-surface-container overflow-hidden">
              <div className="w-1/3 h-full bg-outline-variant"></div>
            </div>
          </div>
          {/* Assisted */}
          <div
            className={`bg-surface-container-lowest border-2 border-primary rounded-[3rem] p-8 flex flex-col items-center text-center cursor-pointer transition-all duration-300 group relative overflow-hidden ${mode === 'assisted' ? 'ring-4 ring-secondary ring-offset-4' : 'hover:bg-surface-container-low'}`}
            onClick={() => handleModeChange('assisted')}
          >
            <div className="absolute inset-0 border-4 border-secondary opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none rounded-[3rem]"></div>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 border-2 border-primary transition-colors ${mode === 'assisted' ? 'bg-secondary text-on-secondary' : 'bg-surface-container group-hover:bg-secondary group-hover:text-on-secondary'}`}>
              <span className="material-symbols-outlined text-3xl">handshake</span>
            </div>
            <h3 className="text-title-md text-primary mb-2">Assisted</h3>
            <p className="text-body-md text-on-surface-variant mb-6 px-4">Executes routine workflows automatically. Prompts for high-stakes decisions.</p>
            <div className="mt-auto w-full h-2 rounded-full bg-surface-container overflow-hidden">
              <div className="w-2/3 h-full bg-secondary"></div>
            </div>
          </div>
          {/* Autonomous */}
          <div
            className={`bg-surface-container-lowest border-2 border-primary rounded-[3rem] p-8 flex flex-col items-center text-center cursor-pointer transition-all duration-300 group ${mode === 'autonomous' ? 'ring-4 ring-tertiary-container ring-offset-4' : 'hover:bg-surface-container-low'}`}
            onClick={() => handleModeChange('autonomous')}
          >
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 border-2 border-primary transition-colors ${mode === 'autonomous' ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container group-hover:bg-primary group-hover:text-on-primary'}`}>
              <span className="material-symbols-outlined text-3xl">smart_toy</span>
            </div>
            <h3 className="text-title-md text-primary mb-2">Autonomous</h3>
            <p className="text-body-md text-on-surface-variant mb-6 px-4">Full operational capability based on pre-defined strategic objectives.</p>
            <div className="mt-auto w-full h-2 rounded-full bg-surface-container overflow-hidden">
              <div className="w-full h-full bg-tertiary-container"></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Workflow Rules */}
          <div className="lg:col-span-8 bg-surface-container-lowest border-2 border-primary rounded-xl p-8 flex flex-col">
            <div className="flex justify-between items-center mb-8 border-b-2 border-primary pb-4">
              <h3 className="text-headline-lg text-primary">Workflow Rules</h3>
              <button className="bg-primary text-on-primary px-6 py-2 rounded-full font-label-bold text-label-bold hover:bg-surface-tint transition-colors flex items-center gap-2">
                <span className="material-symbols-outlined">add</span>
                New Rule
              </button>
            </div>
            {rules.length > 0 ? (
              <div className="space-y-4">
                {rules.map((rule, idx) => (
                  <div key={idx} className="border-2 border-outline-variant rounded-lg p-4 flex items-center justify-between hover:border-primary transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="bg-surface-container p-2 rounded-full">
                        <span className="material-symbols-outlined">{rule.icon || 'rule'}</span>
                      </div>
                      <div>
                        <p className="text-title-md text-primary">{rule.title}</p>
                        <p className="text-body-md text-on-surface-variant">{rule.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="px-3 py-1 rounded-full font-label-sm text-label-sm border-2 border-primary bg-surface-container">{rule.mode}</span>
                      <span className="material-symbols-outlined text-outline cursor-pointer hover:text-primary">more_vert</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-14 h-14 bg-surface-container-high rounded-full flex items-center justify-center mb-4 border-2 border-outline-variant">
                  <span className="material-symbols-outlined text-on-surface-variant text-2xl">rule</span>
                </div>
                <p className="text-body-lg text-on-surface-variant max-w-sm">
                  No workflow rules configured yet. Add rules to automate common tasks based on your selected mode.
                </p>
              </div>
            )}
          </div>

          {/* Current Mode Info */}
          <div className="lg:col-span-4 bg-surface-container-lowest border-2 border-primary rounded-xl p-8 flex flex-col">
            <h3 className="text-headline-lg text-primary mb-8 border-b-2 border-primary pb-4">Current Mode</h3>
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center border-2 border-primary ${
                mode === 'manual' ? 'bg-primary text-on-primary' :
                mode === 'assisted' ? 'bg-secondary text-on-secondary' :
                'bg-tertiary-container text-on-tertiary-container'
              }`}>
                <span className="material-symbols-outlined text-3xl">
                  {mode === 'manual' ? 'back_hand' : mode === 'assisted' ? 'handshake' : 'smart_toy'}
                </span>
              </div>
              <h4 className="text-title-md text-primary capitalize">{mode}</h4>
              <p className="text-body-md text-on-surface-variant">
                {mode === 'manual' && 'All actions require your explicit approval before execution.'}
                {mode === 'assisted' && 'Routine tasks are automated. High-stakes decisions need approval.'}
                {mode === 'autonomous' && 'Full autonomy within pre-defined strategic boundaries.'}
              </p>
            </div>
            <button className="w-full mt-6 py-2 border-2 border-primary rounded-full font-label-bold text-label-bold hover:bg-surface-container transition-colors">View Activity Log</button>
          </div>
        </div>
      </div>
    </InternalLayout>
  );
}
