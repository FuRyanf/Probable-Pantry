"use client";

import { useState } from 'react';
import { Badge } from '@/components/ui';

type Candidate = {
  id: string;
  candidateName: string;
  quantityValue: number | null;
  quantityUnit: string | null;
  location: string | null;
  confidence: number | null;
  reviewStatus: string;
};

export function ReviewCandidatesClient({ uploadId, initialCandidates }: { uploadId: string; initialCandidates: Candidate[] }) {
  const [candidates, setCandidates] = useState(initialCandidates);
  const [status, setStatus] = useState<string | null>(null);

  function updateField(id: string, key: keyof Candidate, value: string) {
    setCandidates((current) =>
      current.map((candidate) =>
        candidate.id === id
          ? {
              ...candidate,
              [key]: key === 'quantityValue' ? (value ? Number(value) : null) : value,
            }
          : candidate
      )
    );
  }

  function toggleRejected(id: string) {
    setCandidates((current) =>
      current.map((candidate) =>
        candidate.id === id
          ? { ...candidate, reviewStatus: candidate.reviewStatus === 'rejected' ? 'accepted' : 'rejected' }
          : candidate
      )
    );
  }

  async function confirm() {
    setStatus('Confirming...');
    const response = await fetch(`/api/photos/${uploadId}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidates }),
    });

    if (!response.ok) {
      setStatus('Confirm failed');
      return;
    }

    const data = await response.json();
    setStatus(`Confirmed ${data.createdCount} item(s)`);
  }

  return (
    <div className="space-y-4">
      {candidates.map((candidate) => {
        const rejected = candidate.reviewStatus === 'rejected';

        return (
          <div key={candidate.id} className={`rounded-2xl border p-4 transition ${rejected ? 'border-red-200 bg-red-50/70' : 'border-slate-200/80 bg-white'}`}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="font-semibold text-slate-900">Candidate</div>
                <Badge tone={rejected ? 'warn' : 'good'}>{rejected ? 'rejected' : 'accepted'}</Badge>
              </div>
              <div className="text-sm text-slate-500">Confidence: {candidate.confidence ?? '—'}</div>
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              <input className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" value={candidate.candidateName} onChange={(e) => updateField(candidate.id, 'candidateName', e.target.value)} />
              <input className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" value={candidate.quantityValue ?? ''} onChange={(e) => updateField(candidate.id, 'quantityValue', e.target.value)} />
              <input className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" value={candidate.quantityUnit ?? ''} onChange={(e) => updateField(candidate.id, 'quantityUnit', e.target.value)} />
              <input className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100" value={candidate.location ?? ''} onChange={(e) => updateField(candidate.id, 'location', e.target.value)} />
            </div>
            <div className="mt-3 flex items-center justify-end">
              <button className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50" onClick={() => toggleRejected(candidate.id)}>
                {rejected ? 'Re-accept' : 'Reject'}
              </button>
            </div>
          </div>
        );
      })}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-slate-500">{status ?? 'Review candidates before they touch inventory.'}</div>
        <button className="rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:translate-y-[-1px]" onClick={() => void confirm()}>Confirm selected items</button>
      </div>
    </div>
  );
}
