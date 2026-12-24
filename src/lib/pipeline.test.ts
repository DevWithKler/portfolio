import { describe, expect, it } from 'vitest';
import { STAGES, formatDuration, totalSeconds } from './pipeline';

describe('formatDuration', () => {
  it('shows seconds under a minute', () => expect(formatDuration(7)).toBe('7s'));
  it('pads seconds after minutes', () => expect(formatDuration(64)).toBe('1m 04s'));
  it('never goes negative', () => expect(formatDuration(-3)).toBe('0s'));
});

describe('STAGES', () => {
  it('adds up to the shown total', () => expect(totalSeconds(STAGES)).toBe(237));
});
