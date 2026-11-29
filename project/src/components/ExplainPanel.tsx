import { useEffect, useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import type { Decision } from '@/lib/availability';
import { explainAvailability, type ExplainResult } from '@/lib/explain/explainAvailability';

interface ExplainPanelProps {
  decision: Decision;
  roomLabel: string;
  startTime: string;
  endTime: string;
}

export function ExplainPanel({ decision, roomLabel, startTime, endTime }: ExplainPanelProps) {
  const [result, setResult] = useState<ExplainResult | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const inputKey = [
    decision.status,
    decision.status === 'unavailable' ? decision.reason : '',
    roomLabel,
    startTime,
    endTime,
  ].join('|');

  // A new room, time or decision invalidates any previously shown explanation.
  useEffect(() => {
    setResult(null);
    setError(false);
  }, [inputKey]);

  const handleExplain = async () => {
    setLoading(true);
    try {
      const r = await explainAvailability({ decision, roomLabel, startTime, endTime });
      setResult(r);
      setError(false);
    } catch {
      setResult(null);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={handleExplain}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
        ) : (
          <Sparkles className="h-4 w-4 text-blue-600" />
        )}
        Explain availability
      </button>
      {result && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-sm text-slate-700">{result.explanation}</p>
          <p className="mt-1.5 text-xs text-slate-400">
            Generated explanation (mock) - not a confirmed booking status
            {result.fallback && ' \u00b7 fallback used'}
          </p>
        </div>
      )}
      {error && !result && (
        <p className="mt-2 text-sm text-rose-700">Explanation unavailable, please read the result above.</p>
      )}
    </div>
  );
}
