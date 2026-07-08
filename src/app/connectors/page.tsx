"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getConnectors, connectConnector, disconnectConnector } from '@/lib/api';
import type { ConnectorState } from '@/lib/api';

const AVAILABLE_CONNECTORS = ['github', 'gitlab', 'linkedin', 'slack', 'figma', 'notion', 'jira', 'google'] as const;

const CATEGORIES: Record<string, readonly string[]> = {
  Development: ['github', 'gitlab', 'jira'],
  Professional: ['linkedin', 'slack'],
  Design: ['figma'],
  Productivity: ['notion', 'google'],
};

const CONNECTOR_INFO: Record<string, { desc: string; icon: string }> = {
  github: { desc: 'Sync repositories, issues, and pull requests for operational overview.', icon: 'code' },
  gitlab: { desc: 'Connect CI/CD pipelines and issue tracking systems.', icon: 'merge_type' },
  jira: { desc: 'Track issues, sprints, and project management workflows.', icon: 'bug_report' },
  linkedin: { desc: 'Monitor network updates, profile views, and message analytics.', icon: 'group' },
  slack: { desc: 'Integrate team communication channels and notifications.', icon: 'chat' },
  figma: { desc: 'Sync design files, components, and collaboration data.', icon: 'palette' },
  notion: { desc: 'Connect workspace pages, databases, and documentation.', icon: 'article' },
  google: { desc: 'Link Google Workspace services for document and calendar sync.', icon: 'cloud' },
};

type ActiveCategory = 'All Integrations' | 'Development' | 'Professional' | 'Design' | 'Productivity';

export default function ConnectorsPage() {
  const [connectorStates, setConnectorStates] = useState<ConnectorState[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState<ActiveCategory>('All Integrations');
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  const loadConnectors = useCallback(async () => {
    try {
      const states = await getConnectors();
      setConnectorStates(states);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load connectors');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConnectors();
  }, [loadConnectors]);

  function getState(provider: string): ConnectorState | undefined {
    return connectorStates.find(s => s.provider === provider);
  }

  function isConnected(provider: string): boolean {
    const state = getState(provider);
    return state?.status === 'connected';
  }

  async function handleConnect(provider: string) {
    setActionInProgress(provider);
    try {
      await connectConnector(provider);
      await loadConnectors();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to connect ${provider}`);
    } finally {
      setActionInProgress(null);
    }
  }

  async function handleDisconnect(provider: string) {
    setActionInProgress(provider);
    try {
      await disconnectConnector(provider);
      await loadConnectors();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to disconnect ${provider}`);
    } finally {
      setActionInProgress(null);
    }
  }

  // Computed stats
  const connectedCount = AVAILABLE_CONNECTORS.filter(p => isConnected(p)).length;
  const disconnectedCount = AVAILABLE_CONNECTORS.length - connectedCount;
  const failingCount = connectorStates.filter(s => s.status === 'error').length;

  // Filter connectors by category
  function getConnectorsForCategory(category: string): string[] {
    if (category === 'All Integrations') return [...AVAILABLE_CONNECTORS];
    return [...(CATEGORIES[category] || [])];
  }

  // Category counts
  function getCategoryCount(category: string): number {
    return getConnectorsForCategory(category).length;
  }

  // Get visible categories with their connectors
  function getVisibleCategories(): { name: string; connectors: string[] }[] {
    if (activeCategory === 'All Integrations') {
      return Object.entries(CATEGORIES).map(([name, connectors]) => ({
        name,
        connectors: [...connectors],
      }));
    }
    return [{
      name: activeCategory,
      connectors: [...(CATEGORIES[activeCategory] || [])],
    }];
  }

  function formatSyncTime(state: ConnectorState | undefined): string {
    if (!state || state.status !== 'connected') return 'Never synced';
    if (!state.last_synced_at) return 'Not yet synced';
    const d = new Date(state.last_synced_at);
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / 60000);
    if (diff < 1) return 'Synced just now';
    if (diff < 60) return `Synced ${diff}m ago`;
    if (diff < 1440) return `Synced ${Math.floor(diff / 60)}hr ago`;
    return `Synced ${Math.floor(diff / 1440)}d ago`;
  }

  if (loading) {
    return (
      <InternalLayout title="Connectors" description="Integrate external systems to expand Krone's operational intelligence.">
        <div className="flex items-center justify-center py-24">
          <p className="font-body-md text-body-md text-on-surface-variant">Loading connectors...</p>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Connectors" description="Integrate external systems to expand Krone's operational intelligence.">
        <div className="flex items-center justify-center py-24">
          <p className="font-body-md text-body-md text-error">{error}</p>
        </div>
      </InternalLayout>
    );
  }

  return (
    <InternalLayout
      title="Connectors"
      description="Integrate external systems to expand Krone's operational intelligence. Monitored connections update automatically."
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
        {/* Analytics Panel */}
        <div className="col-span-1 md:col-span-4 flex flex-col gap-gutter">
          <div className="bg-surface-container-lowest border-2 border-primary rounded-xl p-6 relative overflow-hidden group">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-secondary opacity-5 rounded-full blur-xl group-hover:bg-secondary group-hover:opacity-10 transition-all duration-500"></div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-title-md text-title-md text-primary">System Health</h3>
              <span className="material-symbols-outlined text-on-tertiary-container bg-tertiary-fixed-dim bg-opacity-20 rounded-full p-2">vital_signs</span>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-end border-b border-outline-variant pb-2">
                <span className="font-body-md text-on-surface-variant">Active Syncs</span>
                <span className="font-headline-lg text-headline-lg text-primary">{connectedCount}</span>
              </div>
              <div className="flex justify-between items-end border-b border-outline-variant pb-2">
                <span className="font-body-md text-on-surface-variant">Disconnected</span>
                <span className="font-headline-lg text-headline-lg text-secondary">{disconnectedCount}</span>
              </div>
              <div className="flex justify-between items-end pb-2">
                <span className="font-body-md text-on-surface-variant">Failing</span>
                <span className="font-headline-lg text-headline-lg text-error">{failingCount}</span>
              </div>
            </div>
          </div>

          <div className="bg-surface border-2 border-primary rounded-xl p-4 flex flex-col">
            <h4 className="font-label-bold text-label-bold text-outline uppercase tracking-wider mb-4 px-2">Categories</h4>
            <nav className="flex flex-col gap-1">
              {(['All Integrations', 'Development', 'Professional', 'Design', 'Productivity'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`text-left px-4 py-2 rounded-full font-label-bold text-label-bold transition-colors flex justify-between items-center border-2 ${
                    activeCategory === cat
                      ? 'bg-primary text-on-primary border-primary'
                      : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high border-transparent'
                  }`}
                >
                  {cat}
                  <span className={`rounded-full px-2 py-0.5 text-xs ${activeCategory === cat ? 'bg-on-primary text-primary' : 'bg-surface-container-highest'}`}>
                    {getCategoryCount(cat)}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Integration Cards Area */}
        <div className="col-span-1 md:col-span-8 flex flex-col gap-8">
          {getVisibleCategories().map(({ name, connectors }) => (
            <section key={name}>
              <div className="flex items-center gap-4 mb-4">
                <h3 className="font-title-md text-title-md text-primary">{name}</h3>
                <div className="h-[2px] bg-primary flex-1"></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter">
                {connectors.map((provider) => {
                  const state = getState(provider);
                  const connected = isConnected(provider);
                  const info = CONNECTOR_INFO[provider];
                  const inProgress = actionInProgress === provider;
                  const displayName = provider.charAt(0).toUpperCase() + provider.slice(1);
                  const statusColor = connected
                    ? 'bg-tertiary-fixed-dim bg-opacity-20 text-on-tertiary-container border-on-tertiary-container'
                    : 'bg-surface-container-high text-on-surface-variant border-outline-variant';

                  return (
                    <div key={provider} className="bg-surface-container-lowest border-2 border-primary rounded-[2rem] p-6 hover:-translate-y-1 transition-transform duration-300 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col">
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-16 h-16 bg-surface-container-high rounded-full border-2 border-primary flex items-center justify-center">
                          <span className="material-symbols-outlined text-primary text-2xl">{info.icon}</span>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-label-sm text-label-sm ${statusColor}`}>
                          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-on-tertiary-container' : 'bg-outline'}`}></span>
                          {connected ? 'Connected' : 'Disconnected'}
                        </span>
                      </div>
                      <div className="mb-6 flex-1">
                        <h4 className="font-title-md text-title-md text-primary mb-1">{displayName}</h4>
                        <p className="font-body-md text-body-md text-on-surface-variant">{info.desc}</p>
                      </div>
                      <div className="flex items-center justify-between border-t border-outline-variant pt-4 mt-auto">
                        <div className="flex items-center gap-2 text-on-surface-variant font-label-sm">
                          <span className="material-symbols-outlined text-[16px]">{connected ? 'sync' : 'sync_disabled'}</span>
                          <span>{formatSyncTime(state)}</span>
                        </div>
                        {connected ? (
                          <button
                            onClick={() => handleDisconnect(provider)}
                            disabled={inProgress}
                            className="text-primary font-label-bold text-label-bold hover:text-secondary transition-colors underline decoration-2 underline-offset-4 disabled:opacity-50"
                          >
                            {inProgress ? 'Working...' : 'Disconnect'}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleConnect(provider)}
                            disabled={inProgress}
                            className="bg-primary text-on-primary px-4 py-2 rounded-full hover:bg-secondary font-label-bold text-label-bold transition-colors disabled:opacity-50"
                          >
                            {inProgress ? 'Working...' : 'Connect'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </InternalLayout>
  );
}
