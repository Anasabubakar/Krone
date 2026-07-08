"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import { getEvidence, approveEvidence, rejectEvidence, type Evidence } from '@/lib/api';

export default function DiffPage() {
  const [allEvidence, setAllEvidence] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    getEvidence()
      .then((data) => setAllEvidence(data || []))
      .catch((err) => setError(err.message || 'Failed to load evidence'))
      .finally(() => setLoading(false));
  }, []);

  const pendingEvidence = allEvidence.filter(e => e.status === 'pending');

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await approveEvidence(id);
      setAllEvidence(prev => prev.map(e => e.id === id ? { ...e, status: 'approved' } : e));
    } catch {
      // Silently handle - could add toast
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    try {
      await rejectEvidence(id);
      setAllEvidence(prev => prev.map(e => e.id === id ? { ...e, status: 'rejected' } : e));
    } catch {
      // Silently handle - could add toast
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <InternalLayout title="Pending Changes" description="Review evidence awaiting your approval.">
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined animate-spin">progress_activity</span>
            <span className="text-body-lg">Loading pending changes...</span>
          </div>
        </div>
      </InternalLayout>
    );
  }

  if (error) {
    return (
      <InternalLayout title="Pending Changes" description="Review evidence awaiting your approval.">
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

  if (pendingEvidence.length === 0) {
    return (
      <InternalLayout title="Pending Changes" description="Review evidence awaiting your approval.">
        <div className="flex flex-col items-center justify-center py-20 gap-6">
          <div className="w-16 h-16 bg-surface-container-high text-on-surface-variant rounded-full flex items-center justify-center border-2 border-primary">
            <span className="material-symbols-outlined text-4xl">done_all</span>
          </div>
          <div className="text-center max-w-md">
            <h2 className="text-headline-lg text-primary mb-2">No pending changes</h2>
            <p className="text-body-lg text-on-surface-variant">
              All evidence has been reviewed. New submissions will appear here for your approval.
            </p>
          </div>
        </div>
      </InternalLayout>
    );
  }

  return (
    <InternalLayout title="Pending Changes" description="Review evidence awaiting your approval.">
      <div className="flex flex-col gap-8">
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: "Pending Review", value: String(pendingEvidence.length), icon: "pending_actions" },
            { label: "Total Evidence", value: String(allEvidence.length), icon: "fact_check" },
            { label: "Approval Rate", value: allEvidence.length > 0 ? `${Math.round((allEvidence.filter(e => e.status === 'approved').length / allEvidence.length) * 100)}%` : '--', icon: "analytics" },
          ].map((stat, idx) => (
            <div key={idx} className="bg-surface-container-lowest rounded-xl p-6 border-2 border-primary flex items-center justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div>
                <p className="font-label-md text-label-md text-secondary mb-1">{stat.label}</p>
                <p className="font-headline-lg text-headline-lg text-primary">{stat.value}</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center border-2 border-primary">
                <span className="material-symbols-outlined text-primary text-3xl">{stat.icon}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Pending Evidence List */}
        <div className="flex flex-col gap-4">
          {pendingEvidence.map((item) => (
            <div key={item.id} className="bg-surface-container-lowest rounded-xl p-6 border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                {/* Evidence Details */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full font-label-md text-label-sm uppercase border border-primary">
                      {item.evidence_type || 'Evidence'}
                    </span>
                    <span className="bg-surface-container-high text-primary px-3 py-1 rounded-full font-label-md text-label-sm border border-outline-variant">
                      {item.source || 'Unknown source'}
                    </span>
                    {item.confidence > 0 && (
                      <span className="font-label-sm text-on-surface-variant">
                        Confidence: {Math.round(item.confidence * 100)}%
                      </span>
                    )}
                  </div>
                  <div className="bg-surface rounded-xl p-4 border border-outline-variant">
                    <p className="text-body-md text-on-surface">{item.content}</p>
                  </div>
                  {item.provenance && (
                    <p className="text-label-sm text-outline mt-2">Provenance: {item.provenance}</p>
                  )}
                  <p className="text-label-sm text-outline mt-1">
                    Submitted: {new Date(item.created_at).toLocaleDateString()}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex lg:flex-col gap-3 lg:items-end shrink-0">
                  <button
                    onClick={() => handleApprove(item.id)}
                    disabled={actionLoading === item.id}
                    className="flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-full font-label-bold text-label-bold border-2 border-primary hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check</span>
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(item.id)}
                    disabled={actionLoading === item.id}
                    className="flex items-center gap-2 bg-surface text-error px-6 py-3 rounded-full font-label-bold text-label-bold border-2 border-primary hover:bg-error-container transition-all disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </InternalLayout>
  );
}
