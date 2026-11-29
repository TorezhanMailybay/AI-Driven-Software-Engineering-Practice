import { describe, it, expect } from 'vitest';
import { filterRooms, parseAttendees, type RoomFilters } from '@/lib/roomFilter';
import { sampleRooms, sampleBookings } from '@/data/sampleData';
import { checkAvailability } from '@/lib/availability';

const ALL_IDS = sampleRooms.map((r) => r.id).sort();

function expectIds(rooms: { id: string }[]): string[] {
  return rooms.map((r) => r.id).sort();
}

function apply(attendees: number, equipment: RoomFilters['equipment'] = []) {
  return filterRooms(sampleRooms, { attendees, equipment });
}

describe('filterRooms — capacity', () => {
  it('exact capacity is included (30 attendees keeps the 30-seat room)', () => {
    expect(apply(30)).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'A-102' })]),
    );
  });

  it('one attendee over capacity excludes that room (31 excludes A-102)', () => {
    const ids = expectIds(apply(31));
    expect(ids).not.toContain('A-102');
  });

  it('zero attendees keeps every room', () => {
    expect(expectIds(apply(0))).toEqual(ALL_IDS);
  });
});

describe('filterRooms — equipment', () => {
  it('ALL selected items required (projector + whiteboard) keeps only rooms with both', () => {
    const ids = expectIds(apply(0, ['projector', 'whiteboard']));
    expect(ids).toEqual(['A-101', 'D-301']);
  });

  it('a room missing one selected item is excluded', () => {
    // C-110 has whiteboard but no projector
    const ids = expectIds(apply(0, ['projector', 'whiteboard']));
    expect(ids).not.toContain('C-110');
  });

  it('single equipment item works (video-conference)', () => {
    const ids = expectIds(apply(0, ['video-conference']));
    expect(ids).toEqual(['B-201', 'D-301']);
  });

  it('no equipment selection keeps every room', () => {
    expect(expectIds(apply(0, []))).toEqual(ALL_IDS);
  });
});

describe('filterRooms — combined filters', () => {
  it('capacity and equipment combined (40+ attendees with projector + whiteboard)', () => {
    const ids = expectIds(apply(40, ['projector', 'whiteboard']));
    expect(ids).toEqual(['A-101', 'D-301']);
  });

  it('capacity narrows combined result (50+ attendees with projector + whiteboard)', () => {
    const ids = expectIds(apply(50, ['projector', 'whiteboard']));
    expect(ids).toEqual(['D-301']);
  });
});

describe('filterRooms — blocked rooms', () => {
  it('a blocked room stays in the filtered list', () => {
    const ids = expectIds(apply(0, ['video-conference']));
    expect(ids).toContain('B-201');
  });

  it('checkAvailability still reports the blocked room unavailable for a valid slot', () => {
    const blocked = sampleRooms.find((r) => r.id === 'B-201')!;
    const result = checkAvailability(
      { start: 800, end: 860 },
      blocked,
      sampleBookings,
      540,
    );
    expect(result.status).toBe('unavailable');
  });
});

describe('filterRooms — edge cases', () => {
  it('impossible request (500 attendees) returns an empty array', () => {
    expect(apply(500, [])).toEqual([]);
  });

  it('does not mutate the input array', () => {
    const snapshot = [...sampleRooms];
    filterRooms(sampleRooms, { attendees: 30, equipment: ['projector'] });
    expect(sampleRooms).toEqual(snapshot);
  });

  it('does not mutate any room in the input array', () => {
    const snapshot = structuredClone(sampleRooms);
    filterRooms(sampleRooms, { attendees: 30, equipment: ['projector'] });
    expect(sampleRooms).toEqual(snapshot);
  });
});

describe('parseAttendees', () => {
  it('parses a positive integer string', () => {
    expect(parseAttendees('12')).toBe(12);
  });

  it('returns 0 for an empty string', () => {
    expect(parseAttendees('')).toBe(0);
  });

  it('returns 0 for non-numeric input', () => {
    expect(parseAttendees('abc')).toBe(0);
  });

  it('returns 0 for negative input', () => {
    expect(parseAttendees('-3')).toBe(0);
  });
});
