"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getConnectors, type ConnectorState } from '@/lib/api';

export default function PublishingPage() {
  const [connectors, setConnectors] = useState<ConnectorState[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getConnectors()
      .then((data) => setConnectors(data || []))
      .catch((err) => setError(err.message || 'Failed to load publishing destinations'))
      .finally(() => setLoading(false));
  }, []);

  const providerIcon = (provider: string) => {
    switch (provider.toLowerCase()) {
      case 'linkedin': return 'work';
      case 'github': return 'code';
      case 'twitter': case 'x': return 'tag';
      case 'portfolio': case 'website': return 'web';
      case 'resume': return 'description';
      case 'blog': return 'edit_note';
      default: return 'link';
    }
  };

  const isConnected = (connector: ConnectorState) => connector.status === 'connected';

  if (loading) {
    return (
      <InternalLayout title="Publishing Center" description="Manage your professional destinations. Sync identity assets and review pending updates across platforms.">
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined animate-spin">progress_activity</span>
            <span className="text-body-lg">Loading publishing destinations...</span>
          </div>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Publishing Center" description="Manage your professional destinations. Sync identity assets and review pending updates across platforms.">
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

  if (connectors.length === 0) {
    return (
      <InternalLayout title="Publishing Center" description="Manage your professional destinations. Sync identity assets and review pending updates across platforms.">
        <div className="flex flex-col items-center justify-center py-20 gap-6">
          <div className="w-16 h-16 bg-surface-container-high text-on-surface-variant rounded-full flex items-center justify-center border-2 border-primary">
            <span className="material-symbols-outlined text-4xl">rocket_launch</span>
          </div>
          <div className="text-center max-w-md">
            <h2 className="text-headline-lg text-primary mb-2">No publishing destinations connected</h2>
            <p className="text-body-lg text-on-surface-variant">
              Connect platforms in the Connectors page to start publishing your professional identity.
            </p>
          </div>
        </div>
      </InternalLayout>
    );
  }

  const connectedCount = connectors.filter(isConnected).length;

  return (
    <InternalLayout title="Publishing Center" description="Manage your professional destinations. Sync identity assets and review pending updates across platforms.">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div className="max-w-2xl">
          <h1 className="text-display-lg text-primary mb-4 tracking-tighter font-black">Publishing Center</h1>
          <p className="text-body-lg text-on-surface-variant">
            {connectedCount} of {connectors.length} platform{connectors.length !== 1 ? 's' : ''} connected.
          </p>
        </div>
        <button
          className="py-4 px-8 rounded-full border-2 border-primary bg-primary text-on-primary font-label-md text-label-md uppercase hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center gap-2 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={connectedCount === 0}
        >
          <span className="material-symbols-outlined">rocket_launch</span>
          Publish All Pending
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
        {connectors.map((connector, idx) => {
          const connected = isConnected(connector);
          const spanClass = idx === 0 ? 'md:col-span-8' : idx === 1 ? 'md:col-span-4' : 'md:col-span-6';

          return (
            <div
              key={connector.id}
              className={`${spanClass} bg-surface rounded-[3rem] border-2 ${
                connected ? 'border-primary' : 'border-outline-variant opacity-80 hover:opacity-100'
              } shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-8 flex flex-col justify-between relative overflow-hidden group hover:-translate-y-1 transition-all`}
            >
              {!connected && (
                <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000 0, #000 2px, transparent 2px, transparent 8px)' }}></div>
              )}
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 border-primary ${
                    connected ? 'bg-primary text-on-primary' : 'bg-surface-container text-secondary'
                  }`}>
                    <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {providerIcon(connector.provider)}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-headline-lg text-primary font-bold capitalize">{connector.provider}</h2>
                    {connector.last_synced_at && (
                      <p className="text-body-md text-secondary">
                        Last synced: {new Date(connector.last_synced_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
                <div className={`px-4 py-2 rounded-full border-2 border-primary flex items-center gap-2 font-label-md text-label-md uppercase ${
                  connected
                    ? 'bg-secondary-container text-primary'
                    : 'bg-error-container text-on-error-container'
                }`}>
                  <span className="material-symbols-outlined text-sm">
                    {connected ? 'check_circle' : 'cloud_off'}
                  </span>
                  {connected ? 'Connected' : 'Disconnected'}
                </div>
              </div>

              {connector.error_message && (
                <p className="text-body-md text-error mb-4 relative z-10">{connector.error_message}</p>
              )}

              <div className="flex justify-between items-end relative z-10">
                <div>
                  <p className="font-label-md text-label-md text-secondary uppercase mb-1">Status</p>
                  <p className={`text-body-md font-semibold flex items-center gap-2 ${connected ? 'text-primary' : 'text-error'}`}>
                    <span className="material-symbols-outlined text-sm">{connected ? 'sync' : 'sync_disabled'}</span>
                    {connected ? 'Synced' : 'Not connected'}
                  </p>
                </div>
                <button
                  className={`py-3 px-6 rounded-full border-2 border-primary font-label-md text-label-md uppercase transition-all ${
                    connected
                      ? 'bg-primary text-on-primary hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]'
                      : 'bg-surface text-primary hover:bg-surface-container-high cursor-not-allowed opacity-60'
                  }`}
                  disabled={!connected}
                >
                  {connected ? 'Publish' : 'Connect First'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </InternalLayout>
  );
}
