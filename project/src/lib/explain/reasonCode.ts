import type { Decision } from '@/lib/availability';

export type ReasonCode =
  | 'AVAILABLE'
  | 'INVALID_INTERVAL'
  | 'PAST_START'
  | 'TOO_LONG'
  | 'ROOM_BLOCKED'
  | 'OVERLAP'
  | 'UNKNOWN';

export function toReasonCode(decision: Decision): ReasonCode {
  if (decision.status === 'available') return 'AVAILABLE';
  const r = decision.reason;
  if (
    r === 'Please enter a valid start and end time.' ||
    r === 'Times must fall between 00:00 and 24:00.' ||
    r === 'End time must be later than start time.'
  ) {
    return 'INVALID_INTERVAL';
  }
  if (r.startsWith('Start time must be after the current time')) return 'PAST_START';
  if (r === 'Bookings cannot be longer than 2 hours (120 minutes).') return 'TOO_LONG';
  if (r.endsWith('is currently blocked and unavailable for booking.')) return 'ROOM_BLOCKED';
  if (r.startsWith('Overlaps an existing booking')) return 'OVERLAP';
  return 'UNKNOWN';
}
