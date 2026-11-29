import type { Booking, Room } from '@/types';
import { checkAvailability, MAX_BOOKING_MINUTES, type Decision } from '@/lib/availability';
import { timeStrToMinutes } from '@/lib/time';

export function toInterval(startStr: string, endStr: string) {
  return { start: timeStrToMinutes(startStr), end: timeStrToMinutes(endStr) };
}

export function previewInterval(
  startStr: string,
  endStr: string,
  currentTime?: number,
): { start: number; end: number } | null {
  const { start, end } = toInterval(startStr, endStr);
  if (Number.isNaN(start) || Number.isNaN(end) || start >= end) return null;
  if (currentTime !== undefined) {
    if (start <= currentTime) return null;
    if (end - start > MAX_BOOKING_MINUTES) return null;
  }
  return { start, end };
}

export function checkRequest(
  startStr: string,
  endStr: string,
  room: Room,
  bookings: Booking[],
  currentTime: number,
): Decision {
  return checkAvailability(toInterval(startStr, endStr), room, bookings, currentTime);
}
