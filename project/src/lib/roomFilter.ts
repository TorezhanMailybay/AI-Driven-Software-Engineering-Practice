import type { Equipment, Room } from '@/types';

export const ALL_EQUIPMENT: Equipment[] = [
  'projector',
  'whiteboard',
  'computers',
  'video-conference',
];

export interface RoomFilters {
  attendees: number;
  equipment: Equipment[];
}

export function parseAttendees(raw: string): number {
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return 0;
  return n;
}

export function filterRooms(rooms: Room[], filters: RoomFilters): Room[] {
  const { attendees, equipment } = filters;
  return rooms.filter(
    (r) => r.capacity >= attendees && equipment.every((e) => r.equipment.includes(e)),
  );
}

export function resolveSelectedRoom(visibleRooms: Room[], selectedId: string): Room | null {
  return visibleRooms.find((r) => r.id === selectedId) ?? visibleRooms[0] ?? null;
}
