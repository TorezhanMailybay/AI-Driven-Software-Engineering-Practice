import { describe, it, expect } from 'vitest';
import { timeStrToMinutes, minutesToTimeStr } from '@/lib/time';

describe('timeStrToMinutes', () => {
  it('parses valid HH:MM strings', () => {
    expect(timeStrToMinutes('00:00')).toBe(0);
    expect(timeStrToMinutes('09:30')).toBe(570);
    expect(timeStrToMinutes('14:00')).toBe(840);
    expect(timeStrToMinutes('23:59')).toBe(1439);
  });

  it('returns NaN for empty string', () => {
    expect(timeStrToMinutes('')).toBeNaN();
  });

  it('returns NaN for malformed input', () => {
    expect(timeStrToMinutes('abc:def')).toBeNaN();
    expect(timeStrToMinutes('12')).toBeNaN();
    expect(timeStrToMinutes('--:--')).toBeNaN();
  });

  it('returns NaN for out-of-range or malformed clock values', () => {
    expect(timeStrToMinutes('25:00')).toBeNaN();
    expect(timeStrToMinutes('99:99')).toBeNaN();
    expect(timeStrToMinutes('09:')).toBeNaN();
    expect(timeStrToMinutes('07:70')).toBeNaN();
    expect(timeStrToMinutes(':')).toBeNaN();
  });

  it('accepts boundary values including the exact string 24:00', () => {
    expect(timeStrToMinutes('00:00')).toBe(0);
    expect(timeStrToMinutes('09:30')).toBe(570);
    expect(timeStrToMinutes('23:59')).toBe(1439);
    expect(timeStrToMinutes('24:00')).toBe(1440);
  });
});

describe('minutesToTimeStr', () => {
  it('formats valid minute values as HH:MM', () => {
    expect(minutesToTimeStr(0)).toBe('00:00');
    expect(minutesToTimeStr(570)).toBe('09:30');
    expect(minutesToTimeStr(840)).toBe('14:00');
    expect(minutesToTimeStr(1439)).toBe('23:59');
  });

  it('clamps below 0 to 00:00', () => {
    expect(minutesToTimeStr(-10)).toBe('00:00');
    expect(minutesToTimeStr(-1)).toBe('00:00');
  });

  it('clamps above 1440 to 24:00', () => {
    expect(minutesToTimeStr(1440)).toBe('24:00');
    expect(minutesToTimeStr(1500)).toBe('24:00');
  });

  it('rounds fractional minutes to the nearest integer', () => {
    expect(minutesToTimeStr(570.4)).toBe('09:30');
    expect(minutesToTimeStr(570.5)).toBe('09:31');
  });

  it('round-trips through timeStrToMinutes for in-range values', () => {
    for (const min of [0, 1, 570, 840, 1020, 1439, 1440]) {
      expect(timeStrToMinutes(minutesToTimeStr(min))).toBe(min);
    }
  });
});
