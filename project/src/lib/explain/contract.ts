import type { ReasonCode } from './reasonCode';

export interface ExplainInput {
  roomLabel: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}

export interface ExplainOutput {
  explanation: string;
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const VALID_CODES: ReasonCode[] = [
  'AVAILABLE',
  'INVALID_INTERVAL',
  'PAST_START',
  'TOO_LONG',
  'ROOM_BLOCKED',
  'OVERLAP',
  'UNKNOWN',
];

export function validateInput(input: ExplainInput): string | null {
  if (typeof input.roomLabel !== 'string' || input.roomLabel.length < 1 || input.roomLabel.length > 60) {
    return 'roomLabel must be between 1 and 60 characters';
  }
  if (!TIME_RE.test(input.startTime)) return 'startTime must be a valid HH:MM time';
  if (!TIME_RE.test(input.endTime)) return 'endTime must be a valid HH:MM time';
  if (!VALID_CODES.includes(input.reasonCode)) return 'reasonCode is not a recognised value';
  const availableCode = input.reasonCode === 'AVAILABLE';
  if (availableCode !== input.isAvailable) {
    return 'isAvailable is inconsistent with reasonCode';
  }
  return null;
}

export function validateOutput(output: ExplainOutput): string | null {
  if (typeof output.explanation !== 'string' || output.explanation.trim().length === 0) {
    return 'explanation must be non-empty';
  }
  if (output.explanation.length > 240) return 'explanation must be at most 240 characters';
  const sentences = output.explanation
    .split(/[.!?]/)
    .filter((s) => s.trim().length > 0).length;
  if (sentences > 2) return 'explanation must be at most 2 sentences';
  if (/[<>]/.test(output.explanation)) return 'explanation must not contain markup';
  return null;
}
