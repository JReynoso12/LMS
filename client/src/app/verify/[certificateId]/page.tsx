'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

async function verifyCert(id: string) {
  const r = await fetch(`/api/certificates/verify/${id}`);
  const data = await r.json();
  if (!r.ok) return { valid: false };
  return data;
}

export default function VerifyCertificate() {
  const params = useParams<{ certificateId: string }>() ?? null;
  const raw = params && 'certificateId' in params ? params.certificateId : undefined;
  const id = typeof raw === 'string' ? raw : Array.isArray(raw) ? raw[0] ?? '' : '';

  const { data, isLoading } = useQuery({
    queryKey: ['verify', id],
    queryFn: () => verifyCert(id),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  if (!data?.valid) {
    return (
      <div className="mx-auto max-w-md text-center">
        <div className="card border-red-200 bg-red-50/50">
          <p className="font-medium text-red-700">Certificate not found or invalid.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="card border-emerald-200 bg-emerald-50/50">
        <div className="mb-4 inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-4 py-2 text-emerald-800">
          <span className="text-lg">✓</span>
          <span className="font-semibold">Valid certificate</span>
        </div>
        <p className="font-semibold text-slate-900">{data.userName}</p>
        <p className="text-slate-600">completed</p>
        <p className="mt-2 text-lg font-semibold text-slate-900">{data.courseTitle}</p>
        <p className="mt-2 text-sm text-slate-500">
          {new Date(data.issuedAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  );
}
