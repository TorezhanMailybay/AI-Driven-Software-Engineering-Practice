import { Search } from 'lucide-react';
import type { Room } from '@/types';
import { minutesToLabel, timeStrToMinutes } from '@/lib/time';

interface CheckFormProps {
  rooms: Room[];
  selectedRoom: string;
  setSelectedRoom: (v: string) => void;
  startStr: string;
  setStartStr: (v: string) => void;
  endStr: string;
  setEndStr: (v: string) => void;
  onCheck: () => void;
  onReset: () => void;
}

export function CheckForm({
  rooms,
  selectedRoom,
  setSelectedRoom,
  startStr,
  setStartStr,
  endStr,
  setEndStr,
  onCheck,
  onReset,
}: CheckFormProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Check a time slot</h2>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Room</label>
          <select
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} — {r.building}
                {r.blocked ? ' (Blocked)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Start time</label>
          <input
            type="time"
            value={startStr}
            onChange={(e) => setStartStr(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          {startStr && (
            <p className="mt-1 text-xs text-slate-400">
              {minutesToLabel(timeStrToMinutes(startStr))}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">End time</label>
          <input
            type="time"
            value={endStr}
            onChange={(e) => setEndStr(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          {endStr && (
            <p className="mt-1 text-xs text-slate-400">
              {minutesToLabel(timeStrToMinutes(endStr))}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          onClick={onCheck}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
        >
          <Search className="h-4 w-4" />
          Check availability
        </button>
        <button
          onClick={onReset}
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
        >
          Reset
        </button>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Bookings are limited to 2 hours max and must start after the current time. Touching endpoints are allowed.
      </p>
    </div>
  );
}

