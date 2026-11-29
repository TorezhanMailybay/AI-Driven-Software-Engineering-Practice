import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { explainAvailability } from './explainAvailability';
import { toReasonCode } from './reasonCode';
import { checkRequest } from '@/lib/request';
import { sampleRooms, sampleBookings } from '@/data/sampleData';
import type { Decision } from '@/lib/availability';

const CURRENT_TIME = 480; // 08:00

function room(id: string) {
  const r = sampleRooms.find((x) => x.id === id);
  if (!r) throw new Error(`unknown room ${id}`);
  return r;
}

function decisionOf(id: string, start: string, end: string): Decision {
  return checkRequest(start, end, room(id), sampleBookings, CURRENT_TIME);
}

describe('explainAvailability — reason codes and fallback:false (T1-T5)', () => {
  it('T1: available decision -> AVAILABLE, fallback false', async () => {
    const d = decisionOf('A-102', '12:00', '13:00');
    expect(toReasonCode(d)).toBe('AVAILABLE');
    const r = await explainAvailability({ decision: d, roomLabel: 'A-102', startTime: '12:00', endTime: '13:00' });
    expect(r.fallback).toBe(false);
  });

  it('T2: overlap decision -> OVERLAP, fallback false', async () => {
    const d = decisionOf('A-101', '09:30', '10:30');
    expect(toReasonCode(d)).toBe('OVERLAP');
    const r = await explainAvailability({ decision: d, roomLabel: 'A-101', startTime: '09:30', endTime: '10:30' });
    expect(r.fallback).toBe(false);
  });

  it('T3: blocked-room decision -> ROOM_BLOCKED, fallback false', async () => {
    const d = decisionOf('B-201', '12:00', '13:00');
    expect(toReasonCode(d)).toBe('ROOM_BLOCKED');
    const r = await explainAvailability({ decision: d, roomLabel: 'B-201', startTime: '12:00', endTime: '13:00' });
    expect(r.fallback).toBe(false);
  });

  it('T4: invalid-interval decision (end <= start) -> INVALID_INTERVAL, fallback false', async () => {
    const d = decisionOf('A-101', '10:00', '10:00');
    expect(toReasonCode(d)).toBe('INVALID_INTERVAL');
    const r = await explainAvailability({ decision: d, roomLabel: 'A-101', startTime: '10:00', endTime: '10:00' });
    expect(r.fallback).toBe(false);
  });

  it('T5: past-start decision -> PAST_START, fallback false', async () => {
    const d = decisionOf('A-101', '07:00', '08:30');
    expect(toReasonCode(d)).toBe('PAST_START');
    const r = await explainAvailability({ decision: d, roomLabel: 'A-101', startTime: '07:00', endTime: '08:30' });
    expect(r.fallback).toBe(false);
  });
});

describe('explainAvailability — fallback paths', () => {
  it('T6: empty roomLabel -> fallback true', async () => {
    const d = decisionOf('A-102', '12:00', '13:00');
    const r = await explainAvailability({ decision: d, roomLabel: '', startTime: '12:00', endTime: '13:00' });
    expect(r.fallback).toBe(true);
  });

  it('T7: 61-character roomLabel -> fallback true', async () => {
    const d = decisionOf('A-102', '12:00', '13:00');
    const r = await explainAvailability({ decision: d, roomLabel: 'A'.repeat(61), startTime: '12:00', endTime: '13:00' });
    expect(r.fallback).toBe(true);
  });

  it('T9: simulated adapter error -> fallback true, no throw', async () => {
    const d = decisionOf('A-102', '12:00', '13:00');
    const r = await explainAvailability({
      decision: d,
      roomLabel: 'A-102',
      startTime: '12:00',
      endTime: '13:00',
      options: { simulate: 'error' },
    });
    expect(r.fallback).toBe(true);
  });
});

describe('explainAvailability — timeout (T8)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('T8: simulated timeout -> fallback true after 3000 ms', async () => {
    const d = decisionOf('A-102', '12:00', '13:00');
    const p = explainAvailability({
      decision: d,
      roomLabel: 'A-102',
      startTime: '12:00',
      endTime: '13:00',
      options: { simulate: 'timeout' },
    });
    await vi.advanceTimersByTimeAsync(3000);
    const r = await p;
    expect(r.fallback).toBe(true);
  });
});

describe('explainAvailability — non-mutation (T10)', () => {
  it('the Decision object is deep-equal before and after', async () => {
    const d = decisionOf('A-101', '09:30', '10:30');
    const snapshot = structuredClone(d);
    await explainAvailability({ decision: d, roomLabel: 'A-101', startTime: '09:30', endTime: '10:30' });
    expect(d).toEqual(snapshot);
  });
});
