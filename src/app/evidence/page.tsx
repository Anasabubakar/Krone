"use client";

import React, { useState, useEffect } from 'react';
import { InternalLayout } from '@/components/layout/InternalLayout';
import {
  getEvidence,
  approveEvidence,
  rejectEvidence,
  deleteEvidence,
} from '@/lib/api';
import type { Evidence } from '@/lib/api';
import { CircleCheckIcon, XIcon, ActivityIcon, BookOpenIcon, BaggageClaimIcon, Trash2Icon } from '@animateicons/react/lucide';

export default function EvidencePage() {
  const [evidenceList, setEvidenceList] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    loadEvidence();
  }, []);

  async function loadEvidence() {
    try {
      setLoading(true);
      setError(null);
      const data = await getEvidence();
      setEvidenceList(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load evidence');
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(id: string) {
    try {
      setActionLoading(id);
      setError(null);
      await approveEvidence(id);
      await loadEvidence();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve evidence');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleReject(id: string) {
    try {
      setActionLoading(id);
      setError(null);
      await rejectEvidence(id);
      await loadEvidence();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject evidence');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDelete(id: string) {
    try {
      setActionLoading(id);
      setError(null);
      await deleteEvidence(id);
      await loadEvidence();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete evidence');
    } finally {
      setActionLoading(null);
    }
  }

  function statusBadge(status: string) {
    switch (status) {
      case 'approved':
        return (
          <span className="bg-tertiary-fixed-dim text-on-tertiary-fixed px-3 py-1 rounded-full border-2 border-primary font-label-bold text-label-bold flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="bg-error text-on-primary px-3 py-1 rounded-full border-2 border-primary font-label-bold text-label-bold flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>cancel</span>
            Rejected
          </span>
        );
      default:
        return (
          <span className="bg-surface-container-high text-primary px-3 py-1 rounded-full border-2 border-primary font-label-bold text-label-bold flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">pending</span>
            Pending
          </span>
        );
    }
  }

  function sourceIcon(source: string) {
    const lower = source.toLowerCase();
    if (lower.includes('github')) return 'code';
    if (lower.includes('email') || lower.includes('mail')) return 'mail';
    if (lower.includes('linkedin')) return 'work';
    if (lower.includes('slack')) return 'chat';
    return 'description';
  }

  if (loading) {
    return (
      <InternalLayout
        title="Evidence Center"
        description="Review and approve automated impact logging."
      >
        <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
          <p className="font-body-lg text-body-lg text-on-surface-variant">Loading evidence...</p>
        </div>
      </InternalLayout>
    );
  }

  if (error && evidenceList.length === 0) {
    return (
      <InternalLayout
        title="Evidence Center"
        description="Review and approve automated impact logging."
      >
        <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
          <p className="font-body-lg text-body-lg text-error">{error}</p>
        </div>
      </InternalLayout>
    );
  }

  return (
    <InternalLayout
      title="Evidence Center"
      description="Review and approve automated impact logging."
    >
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        {error && (
          <div className="bg-error/10 border-2 border-error rounded-xl p-4">
            <p className="font-body-md text-body-md text-error">{error}</p>
          </div>
        )}

        {evidenceList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <span className="material-symbols-outlined text-[48px] text-outline-variant mb-4">fact_check</span>
            <p className="font-title-md text-title-md text-on-surface-variant text-center">
              No evidence collected yet. Evidence will appear here as you add it.
            </p>
          </div>
        ) : (
          evidenceList.map((item) => (
            <div
              key={item.id}
              className="bg-surface-container-lowest border-2 border-primary rounded-xl p-6 relative hover:-translate-y-1 transition-transform"
            >
              <div className="absolute top-4 right-4">
                {statusBadge(item.status)}
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full border-2 border-primary bg-surface flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary">{sourceIcon(item.source)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-label-bold text-label-bold text-primary">{item.source}</span>
                    <span className="text-on-surface-variant font-label-sm text-label-sm">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="font-body-md text-body-md text-on-surface-variant mb-4 pr-24">
                    {item.content}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-3 py-1 border-2 border-primary rounded-full text-label-sm font-label-bold bg-surface-container-high text-primary">
                      {item.evidence_type}
                    </span>
                    <span className="px-3 py-1 border-2 border-primary rounded-full text-label-sm font-label-bold bg-surface-container-high text-primary flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">speed</span>
                      {Math.round(item.confidence * 100)}% confidence
                    </span>
                  </div>

                  {item.status === 'pending' && (
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => handleApprove(item.id)}
                        disabled={actionLoading === item.id}
                        className="flex-1 bg-primary text-on-primary font-label-bold text-label-bold py-2 rounded-full border-2 border-primary hover:bg-surface-container-highest hover:text-primary transition-colors disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(item.id)}
                        disabled={actionLoading === item.id}
                        className="flex-1 bg-transparent text-primary font-label-bold text-label-bold py-2 rounded-full border-2 border-primary hover:bg-surface-container-high transition-colors disabled:opacity-50"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={actionLoading === item.id}
                        className="w-12 bg-transparent text-primary font-label-bold text-label-bold py-2 rounded-full border-2 border-primary hover:bg-surface-container-high transition-colors flex justify-center items-center disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </InternalLayout>
  );
}
