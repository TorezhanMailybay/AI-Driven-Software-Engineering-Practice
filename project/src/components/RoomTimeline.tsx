import type { Booking, Room } from '@/types';
import { bookingsForRoom } from '@/lib/availability';
import { minutesToLabel, minutesToDuration, MINUTES_PER_DAY } from '@/lib/time';

interface RoomTimelineProps {
  room: Room;
  bookings: Booking[];
  requestInterval?: { start: number; end: number } | null;
  currentTime: number;
}

export function RoomTimeline({ room, bookings, requestInterval, currentTime }: RoomTimelineProps) {
  const roomBookings = bookingsForRoom(bookings, room.id)
    .sort((a, b) => a.start - b.start);

  const pct = (min: number) => `${(min / MINUTES_PER_DAY) * 100}%`;

  const hourMarks = Array.from({ length: 9 }, (_, i) => i * 3); // 0,3,6,...,24

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">{room.name}</h3>
          <p className="text-xs text-slate-500">
            {room.building} &middot; Cap {room.capacity}
            {room.blocked && <span className="ml-2 text-rose-600 font-medium">&middot; Blocked</span>}
          </p>
        </div>
      </div>

      {/* Timeline track */}
      <div className="relative mt-4 h-10 overflow-hidden rounded-md bg-slate-100">
        {/* Existing bookings */}
        {roomBookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-0 flex h-full items-center justify-center overflow-hidden bg-blue-500 px-1 text-[10px] font-medium text-white"
            style={{ left: pct(b.start), width: pct(b.end - b.start) }}
            title={`${minutesToLabel(b.start)}–${minutesToLabel(b.end)} (${b.owner})`}
          >
            {b.end - b.start >= 30 ? `${minutesToLabel(b.start)}` : ''}
          </div>
        ))}

        {/* Requested interval preview */}
        {requestInterval && !room.blocked && (
          <div
            className="absolute top-0 h-full border-2 border-dashed border-emerald-600 bg-emerald-300/40"
            style={{ left: pct(requestInterval.start), width: pct(requestInterval.end - requestInterval.start) }}
            title={`Requested ${minutesToLabel(requestInterval.start)}–${minutesToLabel(requestInterval.end)}`}
          />
        )}

        {/* Current time marker */}
        <div
          className="absolute top-0 z-10 h-full w-0.5 bg-slate-800"
          style={{ left: pct(currentTime) }}
          title="Now"
        />
      </div>

      {/* Hour scale */}
      <div className="relative mt-1 h-4 text-[10px] text-slate-400">
        {hourMarks.map((h) => (
          <span key={h} className="absolute -translate-x-1/2" style={{ left: pct(h * 60) }}>
            {h.toString().padStart(2, '0')}:00
          </span>
        ))}
      </div>

      {/* Booking list */}
      {roomBookings.length > 0 ? (
        <ul className="mt-4 space-y-1.5">
          {roomBookings.map((b) => (
            <li key={b.id} className="flex items-center justify-between text-xs">
              <span className="text-slate-600">
                <span className="font-medium text-slate-700">{minutesToLabel(b.start)}</span>
                {' – '}
                <span className="font-medium text-slate-700">{minutesToLabel(b.end)}</span>
              </span>
              <span className="text-slate-400">
                {minutesToDuration(b.end - b.start)} &middot; {b.owner}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-xs text-slate-400">No existing bookings today.</p>
      )}
    </div>
  );
}
