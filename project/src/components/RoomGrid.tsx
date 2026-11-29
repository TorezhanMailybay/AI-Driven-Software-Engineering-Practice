import type { Booking, Room } from '@/types';
import { RoomTimeline } from '@/components/RoomTimeline';

interface RoomGridProps {
  rooms: Room[];
  bookings: Booking[];
  activeRoomId: string;
  requestInterval: { start: number; end: number } | null;
  currentTime: number;
}

export function RoomGrid({ rooms, bookings, activeRoomId, requestInterval, currentTime }: RoomGridProps) {
  return (
    <div className="mt-8">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Matching rooms</h2>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {rooms.map((room) => (
          <RoomTimeline
            key={room.id}
            room={room}
            bookings={bookings}
            requestInterval={room.id === activeRoomId ? requestInterval : null}
            currentTime={currentTime}
          />
        ))}
      </div>
    </div>
  );
}
