import type { ReasonCode } from './reasonCode';
import type { ExplainInput, ExplainOutput } from './contract';

export interface MockAdapterOptions {
  simulate?: 'timeout' | 'error';
}

function template(code: ReasonCode, i: ExplainInput): string {
  const slot = `${i.startTime}-${i.endTime}`;
  switch (code) {
    case 'AVAILABLE':
      return `${i.roomLabel} is open from ${i.startTime} to ${i.endTime}. The slot satisfies every booking rule, so it can be booked.`;
    case 'INVALID_INTERVAL':
      return `The requested times for ${i.roomLabel} are not a valid interval. Fix the start and end times and try again.`;
    case 'PAST_START':
      return `The start time for ${i.roomLabel} is already in the past. Choose a start time later than the current time.`;
    case 'TOO_LONG':
      return `The ${slot} slot for ${i.roomLabel} exceeds the two-hour limit. Shorten the booking to 120 minutes or less.`;
    case 'ROOM_BLOCKED':
      return `${i.roomLabel} is blocked and cannot be booked. Pick a different room.`;
    case 'OVERLAP':
      return `The ${slot} slot for ${i.roomLabel} overlaps an existing booking. Choose a different time or room.`;
    case 'UNKNOWN':
    default:
      return `${i.roomLabel} is unavailable for the ${slot} slot. Review the request and try again.`;
  }
}

export async function mockExplain(
  input: ExplainInput,
  options: MockAdapterOptions = {},
): Promise<ExplainOutput> {
  if (options.simulate === 'error') {
    throw new Error('mock adapter simulated error');
  }
  if (options.simulate === 'timeout') {
    return new Promise<ExplainOutput>(() => {});
  }
  return { explanation: template(input.reasonCode, input) };
}
