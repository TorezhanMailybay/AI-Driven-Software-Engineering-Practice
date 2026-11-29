import { CheckCircle2, XCircle } from 'lucide-react';
import type { Decision } from '@/lib/availability';

interface ResultBannerProps {
  decision: Decision | null;
}

export function ResultBanner({ decision }: ResultBannerProps) {
  if (!decision) return null;

  if (decision.status === 'available') {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <div>
          <p className="font-semibold text-emerald-800">Available</p>
          <p className="text-sm text-emerald-700">This time slot is open and meets all booking rules.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
      <div>
        <p className="font-semibold text-rose-800">Unavailable</p>
        <p className="text-sm text-rose-700">{decision.reason}</p>
      </div>
    </div>
  );
}
