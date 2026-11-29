import { describe, it, expect } from 'vitest';
import { validateInput, validateOutput, type ExplainInput } from './contract';

function validInput(overrides: Partial<ExplainInput> = {}): ExplainInput {
  return {
    roomLabel: 'A-101',
    startTime: '09:30',
    endTime: '10:30',
    isAvailable: false,
    reasonCode: 'OVERLAP',
    ...overrides,
  };
}

describe('validateInput', () => {
  it('accepts a valid input and returns null', () => {
    expect(validateInput(validInput())).toBeNull();
  });

  it('rejects an empty roomLabel', () => {
    expect(validateInput(validInput({ roomLabel: '' }))).not.toBeNull();
  });

  it('rejects a roomLabel of 61 characters', () => {
    expect(validateInput(validInput({ roomLabel: 'A'.repeat(61) }))).not.toBeNull();
  });

  it('rejects a malformed start time', () => {
    expect(validateInput(validInput({ startTime: '9:30' }))).not.toBeNull();
  });

  it('rejects an inconsistent isAvailable / reasonCode pair', () => {
    expect(
      validateInput(validInput({ isAvailable: true, reasonCode: 'OVERLAP' })),
    ).not.toBeNull();
  });

  it('rejects an unknown reasonCode', () => {
    expect(
      validateInput(validInput({ reasonCode: 'NOPE' as ExplainInput['reasonCode'] })),
    ).not.toBeNull();
  });
});

describe('validateOutput', () => {
  it('accepts a valid output and returns null', () => {
    expect(validateOutput({ explanation: 'The room is available.' })).toBeNull();
  });

  it('rejects an empty explanation', () => {
    expect(validateOutput({ explanation: '   ' })).not.toBeNull();
  });

  it('rejects an explanation over 240 characters', () => {
    expect(validateOutput({ explanation: 'A'.repeat(241) })).not.toBeNull();
  });

  it('rejects an explanation with more than 2 sentences', () => {
    expect(
      validateOutput({ explanation: 'One. Two. Three.' }),
    ).not.toBeNull();
  });

  it('rejects an explanation containing markup', () => {
    expect(validateOutput({ explanation: 'Use <b>bold</b> text.' })).not.toBeNull();
  });
});
