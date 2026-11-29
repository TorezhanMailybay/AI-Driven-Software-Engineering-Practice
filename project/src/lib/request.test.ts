import { describe, it, expect } from 'vitest';
import { toInterval, previewInterval, checkRequest } from '@/lib/request';
import { checkAvailability, MAX_BOOKING_MINUTES } from '@/lib/availability';
import { filterRooms, resolveSelectedRoom } from '@/lib/roomFilter';
import { sampleRooms, sampleBookings } from '@/data/sampleData';

const CURRENT_TIME = 480; // 8:00 AM (fixed clock)

function room(id: string) {
  const r = sampleRooms.find((x) => x.id === id);
  if (!r) throw new Error(`unknown room ${id}`);
  return r;
}

describe('toInterval', () => {
  it("converts '09:30','10:00' to { start: 570, end: 600 }", () => {
    expect(toInterval('09:30', '10:00')).toEqual({ start: 570, end: 600 });
  });
});

describe('previewInterval', () => {
  it('returns null for empty strings', () => {
    expect(previewInterval('', '')).toBeNull();
  });

  it('returns null for reversed times', () => {
    expect(previewInterval('10:00', '09:00')).toBeNull();
  });

  it('returns null for equal times', () => {
    expect(previewInterval('09:30', '09:30')).toBeNull();
  });

  it('returns a valid interval otherwise', () => {
    expect(previewInterval('09:30', '10:00')).toEqual({ start: 570, end: 600 });
  });

  it('R8: returns null for a past start when currentTime is provided', () => {
    // CURRENT_TIME = 480 (08:00); 07:00-08:00 starts in the past
    expect(previewInterval('07:00', '08:00', CURRENT_TIME)).toBeNull();
  });

  it('R8: returns null for a duration over 120 minutes when currentTime is provided', () => {
    // 09:00-11:30 = 150 min, start is in the future but duration exceeds 120
    expect(previewInterval('09:00', '11:30', CURRENT_TIME)).toBeNull();
  });

  it('R8: returns the interval for a valid future slot within 120 minutes', () => {
    // 09:00-10:00 = 60 min, start 540 > currentTime 480
    expect(previewInterval('09:00', '10:00', CURRENT_TIME)).toEqual({ start: 540, end: 600 });
  });

  it('R8: returns null when start equals currentTime', () => {
    // 08:00 = 480 = CURRENT_TIME; start is not strictly after currentTime
    expect(previewInterval('08:00', '09:00', CURRENT_TIME)).toBeNull();
  });

  it('R8: returns the interval for exactly 120 minutes (boundary allowed)', () => {
    // 09:00-11:00 = 120 min, exactly at the limit — allowed
    expect(previewInterval('09:00', '11:00', CURRENT_TIME)).toEqual({ start: 540, end: 660 });
  });

  it('R8: without currentTime, a past start still returns the interval (old behavior)', () => {
    // No third argument — past-time and duration checks are skipped
    expect(previewInterval('07:00', '08:00')).toEqual({ start: 420, end: 480 });
  });
});

describe('checkRequest', () => {
  it('F5: same slot 09:30-10:30 is unavailable for A-101 (overlap) but available for A-102', () => {
    const a101 = checkRequest('09:30', '10:30', room('A-101'), sampleBookings, CURRENT_TIME);
    const a102 = checkRequest('09:30', '10:30', room('A-102'), sampleBookings, CURRENT_TIME);
    expect(a101.status).toBe('unavailable');
    expect(a102.status).toBe('available');
  });

  it('returns unavailable for an empty time string (no crash)', () => {
    const result = checkRequest('', '', room('A-101'), sampleBookings, CURRENT_TIME);
    expect(result.status).toBe('unavailable');
  });

  it('returns unavailable for an invalid time string (no crash)', () => {
    const result = checkRequest('abc', 'def', room('A-101'), sampleBookings, CURRENT_TIME);
    expect(result.status).toBe('unavailable');
  });

  it('does not mutate the bookings', () => {
    const snapshot = structuredClone(sampleBookings);
    checkRequest('09:30', '10:30', room('A-101'), sampleBookings, CURRENT_TIME);
    expect(sampleBookings).toEqual(snapshot);
  });
});

describe('resolveSelectedRoom', () => {
  it('keeps a visible selection', () => {
    const visible = filterRooms(sampleRooms, { attendees: 0, equipment: [] });
    expect(resolveSelectedRoom(visible, 'C-110')?.id).toBe('C-110');
  });

  it('falls back to the first visible room when the selection is filtered out', () => {
    const visible = filterRooms(sampleRooms, { attendees: 0, equipment: ['video-conference'] });
    // visible = B-201, D-301; selection 'A-101' is gone -> first visible
    expect(resolveSelectedRoom(visible, 'A-101')?.id).toBe('B-201');
  });

  it('returns null for an empty list', () => {
    expect(resolveSelectedRoom([], 'A-101')).toBeNull();
  });
});

describe('INTEGRATION: filter + checkRequest', () => {
  it('30 attendees + projector -> A-101, B-201, D-301 with the expected availability', () => {
    const visible = filterRooms(sampleRooms, { attendees: 30, equipment: ['projector'] });
    const ids = visible.map((r) => r.id).sort();
    expect(ids).toEqual(['A-101', 'B-201', 'D-301']);

    // A-101 12:00-13:00 is available
    const a101 = checkRequest('12:00', '13:00', room('A-101'), sampleBookings, CURRENT_TIME);
    expect(a101.status).toBe('available');

    // D-301 10:30-11:30 is unavailable (overlaps 10:00-11:00 booking)
    const d301 = checkRequest('10:30', '11:30', room('D-301'), sampleBookings, CURRENT_TIME);
    expect(d301.status).toBe('unavailable');
    expect(d301.status === 'unavailable' && d301.reason).toMatch(/Overlaps/);

    // B-201 is unavailable (blocked)
    const b201 = checkRequest('12:00', '13:00', room('B-201'), sampleBookings, CURRENT_TIME);
    expect(b201.status).toBe('unavailable');
    expect(b201.status === 'unavailable' && b201.reason).toMatch(/blocked/);
  });
});

describe('MAX_BOOKING_MINUTES parity', () => {
  const a102 = sampleRooms.find((r) => r.id === 'A-102')!;
  const baseStart = 540;
  const maxEnd = baseStart + MAX_BOOKING_MINUTES;
  const overEnd = baseStart + MAX_BOOKING_MINUTES + 1;

  it('accepts a booking of exactly MAX_BOOKING_MINUTES in both modules', () => {
    expect(previewInterval('09:00', '11:00', CURRENT_TIME)).toEqual({ start: baseStart, end: maxEnd });
    expect(
      checkAvailability({ start: baseStart, end: maxEnd }, a102, sampleBookings, CURRENT_TIME),
    ).toEqual({ status: 'available' });
  });

  it('rejects a booking of MAX_BOOKING_MINUTES + 1 in both modules', () => {
    expect(previewInterval('09:00', '11:01', CURRENT_TIME)).toBeNull();
    const decision = checkAvailability(
      { start: baseStart, end: overEnd },
      a102,
      sampleBookings,
      CURRENT_TIME,
    );
    expect(decision.status).toBe('unavailable');
    expect(decision.status === 'unavailable' && decision.reason).toMatch(/120 minutes/);
  });
});
