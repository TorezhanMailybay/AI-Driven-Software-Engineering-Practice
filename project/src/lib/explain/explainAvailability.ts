import type { Decision } from '@/lib/availability';
import { toReasonCode } from './reasonCode';
import { validateInput, validateOutput, type ExplainInput, type ExplainOutput } from './contract';
import { mockExplain, type MockAdapterOptions } from './mockAdapter';

const ADAPTER_TIMEOUT_MS = 3000;

export interface ExplainResult extends ExplainOutput {
  fallback: boolean;
}

export interface ExplainParams {
  decision: Decision;
  roomLabel: string;
  startTime: string;
  endTime: string;
  options?: MockAdapterOptions;
}

function buildFallback(decision: Decision): string {
  if (decision.status === 'available') {
    return 'This time slot is available and meets all booking rules.';
  }
  return decision.reason;
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('explain adapter timed out')), ms);
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

export async function explainAvailability(params: ExplainParams): Promise<ExplainResult> {
  const { decision, roomLabel, startTime, endTime, options } = params;
  const fallbackText = buildFallback(decision);

  const input: ExplainInput = {
    roomLabel,
    startTime,
    endTime,
    isAvailable: decision.status === 'available',
    reasonCode: toReasonCode(decision),
  };

  const inputError = validateInput(input);
  if (inputError) {
    return { explanation: fallbackText, fallback: true };
  }

  try {
    const output = await withTimeout(mockExplain(input, options), ADAPTER_TIMEOUT_MS);
    const outputError = validateOutput(output);
    if (outputError) {
      return { explanation: fallbackText, fallback: true };
    }
    return { explanation: output.explanation, fallback: false };
  } catch {
    return { explanation: fallbackText, fallback: true };
  }
}
