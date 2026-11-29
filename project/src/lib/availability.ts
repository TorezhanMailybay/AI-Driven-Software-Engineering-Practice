import type { Booking, Room } from '@/types';
import { minutesToLabel } from '@/lib/time';

/** Maximum booking duration in minutes (AC2). Single source of truth. */
export const MAX_BOOKING_MINUTES = 120;

export function bookingsForRoom(bookings: Booking[], roomId: string): Booking[] {
  return bookings.filter((b) => b.roomId === roomId);
}

export type Decision =
  | { status: 'available' }
  | { status: 'unavailable'; reason: string };

export interface IntervalInput {
  start: number;
  end: number;
}

/**
 * Evaluate a booking request against the acceptance criteria.
 *
 * AC1: interval valid only when 0 <= start < end <= 1440 and start > currentTime
 * AC2: reject booking longer than 120 minutes
 * AC3: reject when the selected room is blocked
 * AC4: reject overlapping intervals; touching endpoints allowed
 * AC5: pure check — never mutates booking data
 */
export function checkAvailability(
  interval: IntervalInput,
  room: Room,
  bookings: Booking[],
  currentTime: number,
): Decision {
  const { start, end } = interval;

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return { status: 'unavailable', reason: 'Please enter a valid start and end time.' };
  }

  // AC1 — interval bounds and ordering
  if (start < 0 || end > 1440) {
    return { status: 'unavailable', reason: 'Times must fall between 00:00 and 24:00.' };
  }
  if (start >= end) {
    return { status: 'unavailable', reason: 'End time must be later than start time.' };
  }
  if (start <= currentTime) {
    return {
      status: 'unavailable',
      reason: `Start time must be after the current time (${minutesToLabel(currentTime)}).`,
    };
  }

  // AC2 — max duration 120 min
  if (end - start > MAX_BOOKING_MINUTES) {
    return { status: 'unavailable', reason: 'Bookings cannot be longer than 2 hours (120 minutes).' };
  }

  // AC3 — room blocked
  if (room.blocked) {
    return { status: 'unavailable', reason: `${room.name} is currently blocked and unavailable for booking.` };
  }

  // AC4 — overlap check (touching endpoints allowed)
  const conflict = bookingsForRoom(bookings, room.id).find((b) => start < b.end && b.start < end);
  if (conflict) {
    return {
      status: 'unavailable',
      reason: `Overlaps an existing booking (${minutesToLabel(conflict.start)}–${minutesToLabel(conflict.end)}).`,
    };
  }

  return { status: 'available' };
}

