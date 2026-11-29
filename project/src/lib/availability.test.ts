import { describe, it, expect } from 'vitest';
import { checkAvailability } from '@/lib/availability';
import type { Booking, Room } from '@/types';

const CURRENT_TIME = 540; // 9:00 AM (fixed clock)

function makeRoom(overrides: Partial<Room> = {}): Room {
  return {
    id: 'A-101',
    name: 'A-101',
    building: 'Arts Building',
    capacity: 40,
    blocked: false,
    equipment: ['projector', 'whiteboard'],
    ...overrides,
  };
}

// Default fixture: one booking 10:00-11:00 in A-101.
// Passing an explicit list (even an empty one) replaces the default.
function makeBookings(list?: Booking[]): Booking[] {
  const source: Booking[] = list ?? [
    { id: 'b1', roomId: 'A-101', start: 600, end: 660, owner: 'Dr. Lee' },
  ];
  return source.map((b) => ({ ...b })); // fresh copy per test
}

function call(
  start: number,
  end: number,
  room: Room = makeRoom(),
  bookings: Booking[] = makeBookings(),
  currentTime: number = CURRENT_TIME,
) {
  return checkAvailability({ start, end }, room, bookings, currentTime);
}

// Exact decision + the rule that rejected it (not just "some rejection").
function rejected(reason: RegExp) {
  return { status: 'unavailable', reason: expect.stringMatching(reason) };
}

describe('checkAvailability — AC1–AC5', () => {
  it('T01 AC4: touching after an existing booking is available', () => {
    expect(call(660, 720)).toEqual({ status: 'available' });
  });

  it('T02 AC1: start equal to current time is unavailable', () => {
    expect(call(540, 570)).toEqual(rejected(/current time/));
  });

  it('T03 AC1: zero duration (start = end) is unavailable', () => {
    expect(call(720, 720)).toEqual(rejected(/later than start/));
  });

  it('T04 AC1: reversed interval (end before start) is unavailable', () => {
    expect(call(750, 720)).toEqual(rejected(/later than start/));
  });

  it('T05 AC1: end past the day end (1441) is unavailable', () => {
    expect(call(1380, 1441)).toEqual(rejected(/00:00 and 24:00/));
  });

  it('T06 AC2: exactly 120 minutes is available', () => {
    expect(call(720, 840)).toEqual({ status: 'available' });
  });

  it('T07 AC2: 121 minutes is unavailable', () => {
    expect(call(720, 841)).toEqual(rejected(/120 minutes/));
  });

  it('T08 AC4: touching before an existing booking is available', () => {
    expect(call(570, 600)).toEqual({ status: 'available' });
  });

  it('T09 AC4: partial overlap is unavailable', () => {
    expect(call(630, 690)).toEqual(rejected(/Overlaps an existing booking/));
  });

  it('T10 AC4: candidate containing the booking is unavailable', () => {
    expect(call(570, 690)).toEqual(rejected(/Overlaps an existing booking/));
  });

  it('T11 AC4: candidate inside the booking is unavailable', () => {
    expect(call(615, 645)).toEqual(rejected(/Overlaps an existing booking/));
  });

  it('T12 AC4: identical interval is unavailable', () => {
    expect(call(600, 660)).toEqual(rejected(/Overlaps an existing booking/));
  });

  it('T13 AC3: blocked room is unavailable', () => {
    expect(call(660, 720, makeRoom({ blocked: true }))).toEqual(rejected(/blocked/));
  });

  it('T14 AC4: same interval as T09 with no bookings is available', () => {
    expect(call(630, 690, makeRoom(), makeBookings([]))).toEqual({ status: 'available' });
  });

  it('T15 AC5: booking and room data are unchanged after available and rejected calls', () => {
    const room = makeRoom();
    const bookings = makeBookings();
    const roomSnapshot = structuredClone(room);
    const bookingsSnapshot = structuredClone(bookings);

    expect(call(660, 720, room, bookings)).toEqual({ status: 'available' });
    expect(room).toEqual(roomSnapshot);
    expect(bookings).toEqual(bookingsSnapshot);

    expect(call(630, 690, room, bookings).status).toBe('unavailable');
    expect(room).toEqual(roomSnapshot);
    expect(bookings).toEqual(bookingsSnapshot);
  });

  it('T16 AC1: start one minute after current time (541) is available', () => {
    expect(call(541, 571)).toEqual({ status: 'available' });
  });

  it('T17 AC1: end exactly at 1440 is available', () => {
    expect(call(1380, 1440)).toEqual({ status: 'available' });
  });

  it('T18 AC4: a booking in another room does not block this room', () => {
    const otherRoomBooking = makeBookings([
      { id: 'b2', roomId: 'A-102', start: 600, end: 660, owner: 'Dr. Patel' },
    ]);
    expect(call(630, 690, makeRoom(), otherRoomBooking)).toEqual({ status: 'available' });
  });
});
