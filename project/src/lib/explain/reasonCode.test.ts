import { describe, it, expect } from 'vitest';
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

describe('toReasonCode', () => {
  it('maps an available decision to AVAILABLE', () => {
    expect(toReasonCode(decisionOf('A-102', '12:00', '13:00'))).toBe('AVAILABLE');
  });

  it('maps an overlap decision to OVERLAP', () => {
    expect(toReasonCode(decisionOf('A-101', '09:30', '10:30'))).toBe('OVERLAP');
  });

  it('maps a blocked-room decision to ROOM_BLOCKED', () => {
    expect(toReasonCode(decisionOf('B-201', '12:00', '13:00'))).toBe('ROOM_BLOCKED');
  });

  it('maps an invalid-interval decision (end <= start) to INVALID_INTERVAL', () => {
    expect(toReasonCode(decisionOf('A-101', '10:00', '10:00'))).toBe('INVALID_INTERVAL');
  });

  it('maps a past-start decision to PAST_START', () => {
    expect(toReasonCode(decisionOf('A-101', '07:00', '08:30'))).toBe('PAST_START');
  });

  it('maps an unrecognized reason text to UNKNOWN', () => {
    const d: Decision = { status: 'unavailable', reason: 'Something completely unrecognized.' };
    expect(toReasonCode(d)).toBe('UNKNOWN');
  });
});
