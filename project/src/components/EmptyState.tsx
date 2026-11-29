import { SearchX, RotateCcw } from 'lucide-react';

interface EmptyStateProps {
  onClear: () => void;
}

export function EmptyState({ onClear }: EmptyStateProps) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
        <SearchX className="h-7 w-7 text-slate-400" />
      </div>
      <p className="mt-4 text-base font-semibold text-slate-700">No rooms match your requirements</p>
      <p className="mt-1 text-sm text-slate-500">
        Try reducing the number of attendees or removing some equipment filters.
      </p>
      <button
        onClick={onClear}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
      >
        <RotateCcw className="h-4 w-4" />
        Clear filters
      </button>
    </div>
  );
}
