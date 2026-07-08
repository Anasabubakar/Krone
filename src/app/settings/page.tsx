"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getMe, updateMe, getSettings, updateSettings } from '@/lib/api';
import type { User, UserSettings } from '@/lib/api';
import {
  UserPenIcon,
  BrainIcon,
  LockIcon,
  EyeIcon,
  CheckIcon,
  ChevronRightIcon,
  XIcon,
  ShieldCheckIcon,
  SettingsIcon,
} from '@animateicons/react/lucide';

interface Preferences {
  output_tone: string;
  reasoning_depth: string;
  execution_autonomy: boolean;
  require_manual_review: boolean;
  auto_tag_sensitive: boolean;
  log_autonomous_decisions: boolean;
}

const DEFAULT_PREFERENCES: Preferences = {
  output_tone: 'Analytical (Default)',
  reasoning_depth: 'Balanced',
  execution_autonomy: true,
  require_manual_review: false,
  auto_tag_sensitive: true,
  log_autonomous_decisions: true,
};

function parsePreferences(raw: string | undefined): Preferences {
  if (!raw) return { ...DEFAULT_PREFERENCES };
  try {
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [u, s] = await Promise.all([getMe(), getSettings()]);
        setUser(u);
        setFullName(u.full_name);
        setEmail(u.email);
        setSettings(s);
        setPreferences(parsePreferences(s.preferences));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load settings');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSaveProfile() {
    setSavingProfile(true);
    try {
      const updated = await updateMe({ full_name: fullName, avatar_url: user?.avatar_url || '' });
      setUser(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSaveSettings() {
    setSavingSettings(true);
    try {
      const updated = await updateSettings(JSON.stringify(preferences));
      setSettings(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  }

  function updatePref<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setPreferences(prev => ({ ...prev, [key]: value }));
  }

  if (loading) {
    return (
      <InternalLayout title="System Configuration" description="Manage your Krone intelligence parameters and operational security.">
        <div className="flex items-center justify-center py-24">
          <p className="font-body-md text-body-md text-on-surface-variant">Loading settings...</p>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="System Configuration" description="Manage your Krone intelligence parameters and operational security.">
        <div className="flex items-center justify-center py-24">
          <p className="font-body-md text-body-md text-error">{error}</p>
        </div>
      </InternalLayout>
    );
  }

  const initial = (fullName || email || '?').charAt(0).toUpperCase();

  return (
    <InternalLayout
      title="System Configuration"
      description="Manage your Krone intelligence parameters and operational security."
    >
      <div className="flex flex-col gap-8">
        {/* User Profile Section */}
        <section className="bg-surface-container-lowest border-2 border-primary rounded-[3rem] p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
            <div className="relative group cursor-pointer">
              <div className="relative w-32 h-32 rounded-full border-2 border-primary overflow-hidden bg-primary flex items-center justify-center">
                <span className="text-on-primary font-bold text-5xl select-none">{initial}</span>
              </div>
              <div className="absolute inset-0 bg-primary/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                <span className="text-surface-container-lowest"><UserPenIcon size={20} /></span>
              </div>
            </div>
            <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="font-label-bold text-label-bold text-primary">Primary Designate</label>
                <input
                  className="w-full bg-surface-container-low border-2 border-primary rounded-full px-6 py-3 font-body-md text-body-md text-primary focus:outline-none focus:ring-0 focus:bg-surface-container-highest transition-colors"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-label-bold text-label-bold text-primary">Contact Vector</label>
                <input
                  className="w-full bg-surface-container-low border-2 border-primary rounded-full px-6 py-3 font-body-md text-body-md text-primary focus:outline-none focus:ring-0 focus:bg-surface-container-highest transition-colors"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <button
              onClick={handleSaveProfile}
              disabled={savingProfile}
              className="bg-primary text-on-primary font-label-bold text-label-bold px-8 py-3 rounded-full hover:bg-secondary transition-colors disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* AI Preferences */}
          <section className="lg:col-span-7 bg-surface-container-lowest border-2 border-primary rounded-xl p-8 flex flex-col gap-8">
            <div>
              <h3 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-3 border-b-2 border-primary pb-4 mb-6">
                <span className="text-primary"><BrainIcon size={24} /></span>
                Cognitive Parameters
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-6">Adjust the operational personality and processing depth of your intelligence unit.</p>
            </div>
            <div className="flex flex-col gap-6">
              {/* Tone Preference */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 border-2 border-primary rounded-xl bg-surface-container-low">
                <div>
                  <h4 className="font-title-md text-title-md text-primary">Output Tone</h4>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Default communication style for drafts and responses.</p>
                </div>
                <select
                  className="appearance-none bg-surface-container-lowest border-2 border-primary rounded-full px-6 py-2 font-label-bold text-label-bold text-primary focus:outline-none cursor-pointer pr-10 relative"
                  value={preferences.output_tone}
                  onChange={(e) => updatePref('output_tone', e.target.value)}
                >
                  <option>Analytical (Default)</option>
                  <option>Empathetic</option>
                  <option>Direct</option>
                </select>
              </div>
              {/* Reasoning Depth */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 border-2 border-primary rounded-xl bg-surface-container-low">
                <div>
                  <h4 className="font-title-md text-title-md text-primary">Reasoning Depth</h4>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Balance between speed and exhaustiveness.</p>
                </div>
                <div className="flex border-2 border-primary rounded-full overflow-hidden">
                  {(['Fast', 'Balanced', 'Deep'] as const).map((depth) => (
                    <button
                      key={depth}
                      onClick={() => updatePref('reasoning_depth', depth)}
                      className={`px-4 py-2 font-label-bold text-label-bold transition-colors ${
                        preferences.reasoning_depth === depth
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-lowest text-primary hover:bg-surface-container'
                      } ${depth === 'Fast' ? 'border-r-2 border-primary' : depth === 'Deep' ? 'border-l-2 border-primary' : ''}`}
                    >
                      {depth}
                    </button>
                  ))}
                </div>
              </div>
              {/* Execution Autonomy */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 border-2 border-primary rounded-xl bg-surface-container-low">
                <div>
                  <h4 className="font-title-md text-title-md text-primary">Execution Autonomy</h4>
                  <p className="font-label-sm text-label-sm text-on-surface-variant">Allow automatic action taking on routine tasks.</p>
                </div>
                <div
                  className="relative inline-block w-14 h-8 align-middle cursor-pointer"
                  onClick={() => updatePref('execution_autonomy', !preferences.execution_autonomy)}
                >
                  <div className={`absolute w-8 h-8 rounded-full bg-white border-4 border-primary transition-transform duration-200 ease-in-out ${preferences.execution_autonomy ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  <div className={`block overflow-hidden h-8 rounded-full border-2 border-primary transition-colors duration-200 ${preferences.execution_autonomy ? 'bg-primary' : 'bg-surface'}`}></div>
                </div>
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <button
                onClick={handleSaveSettings}
                disabled={savingSettings}
                className="bg-primary text-on-primary font-label-bold text-label-bold px-8 py-3 rounded-full hover:bg-secondary transition-colors disabled:opacity-50"
              >
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </section>

          {/* Security & Integrity */}
          <div className="lg:col-span-5 flex flex-col gap-gutter">
            <section className="bg-surface-container-lowest border-2 border-primary rounded-xl p-8 flex-1">
              <h3 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-3 border-b-2 border-primary pb-4 mb-6">
                <span className="text-primary"><LockIcon size={24} /></span>
                Access Control
              </h3>
              <div className="flex flex-col gap-4">
                <h4 className="font-title-md text-title-md text-primary">API Key</h4>
                <div className="flex items-center justify-between p-4 border-2 border-primary rounded-full bg-surface-container-low">
                  <code className="font-mono text-primary font-bold tracking-widest">kr_live_••••••••</code>
                  <button className="text-secondary hover:text-primary transition-colors flex items-center">
                    <span className="text-on-primary"><EyeIcon size={20} /></span>
                  </button>
                </div>
                <button className="w-full mt-2 border-2 border-primary rounded-full py-2 font-label-bold text-label-bold text-primary hover:bg-surface-container transition-colors">
                  Regenerate Key
                </button>
              </div>
            </section>

            <section className="bg-primary text-on-primary border-2 border-primary rounded-xl p-8 flex-1 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-48 h-48 border-4 border-on-primary rounded-full opacity-10 pointer-events-none"></div>
              <h3 className="font-headline-lg text-headline-lg text-on-primary font-bold flex items-center gap-3 border-b-2 border-on-primary/30 pb-4 mb-6 relative z-10">
                <span className="text-on-primary"><SettingsIcon size={24} /></span>
                Publishing Logic
              </h3>
              <div className="flex flex-col gap-4 relative z-10">
                {([
                  { key: 'require_manual_review' as const, label: "Require manual review for external emails" },
                  { key: 'auto_tag_sensitive' as const, label: "Auto-tag sensitive internal documents" },
                  { key: 'log_autonomous_decisions' as const, label: "Log all autonomous decisions to Timeline" },
                ]).map((rule) => (
                  <label key={rule.key} className="flex items-center gap-3 cursor-pointer group">
                    <div
                      className={`w-6 h-6 border-2 border-on-primary rounded flex items-center justify-center transition-colors ${preferences[rule.key] ? 'bg-on-primary' : 'bg-transparent'}`}
                      onClick={() => updatePref(rule.key, !preferences[rule.key])}
                    >
                      <span className={`text-[16px] ${preferences[rule.key] ? 'text-primary' : 'text-transparent'} transition-colors`}>
                        <CheckIcon size={16} />
                      </span>
                    </div>
                    <span className="font-body-md text-body-md">{rule.label}</span>
                  </label>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </InternalLayout>
  );
}
