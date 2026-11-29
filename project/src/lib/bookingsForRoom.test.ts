import { describe, it, expect } from 'vitest';
import { bookingsForRoom } from '@/lib/availability';
import { sampleBookings } from '@/data/sampleData';

describe('bookingsForRoom', () => {
  it('returns only the bookings for the requested room', () => {
    const a101 = bookingsForRoom(sampleBookings, 'A-101');
    expect(a101).toHaveLength(2);
    expect(a101.every((b) => b.roomId === 'A-101')).toBe(true);
  });

  it('returns an empty array for an unknown room', () => {
    expect(bookingsForRoom(sampleBookings, 'ZZ-999')).toEqual([]);
  });

  it('does not mutate the input array', () => {
    const snapshot = structuredClone(sampleBookings);
    bookingsForRoom(sampleBookings, 'A-101');
    expect(sampleBookings).toEqual(snapshot);
  });
});
