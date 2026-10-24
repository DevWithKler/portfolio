import { describe, expect, it } from 'vitest';
import { formatDuration, monthsBetween, spanPercent, workDuration, type WorkEvent } from './work';

const job = (start: string, end: string | null): WorkEvent => ({
  id: 'x',
  company: 'Co',
  role: 'Role',
  type: 'Full-time',
  start,
  end,
  period: '',
  summary: '',
});

describe('monthsBetween', () => {
  it('counts both the first and last month', () => {
    expect(monthsBetween('2024-07', '2024-09')).toBe(3);
    expect(monthsBetween('2025-12', '2026-10')).toBe(11);
    expect(monthsBetween('2024-01', '2024-01')).toBe(1);
  });
});

describe('formatDuration', () => {
  it('uses months under a year and years plus months after', () => {
    expect(formatDuration(1)).toBe('1 month');
    expect(formatDuration(3)).toBe('3 months');
    expect(formatDuration(12)).toBe('1 year');
    expect(formatDuration(14)).toBe('1 year 2 months');
    expect(formatDuration(25)).toBe('2 years 1 month');
  });
});

describe('workDuration', () => {
  it('measures an open-ended job up to the given date', () => {
    expect(workDuration(job('2025-12', null), new Date(2026, 9, 24))).toBe('11 months');
  });

  it('measures a finished job from its own end', () => {
    expect(workDuration(job('2024-07', '2024-09'), new Date(2026, 9, 24))).toBe('3 months');
  });
});

describe('spanPercent', () => {
  it('places a span inside an axis as left and width percentages', () => {
    expect(spanPercent('2024-07', '2024-09', '2024-01', '2024-12')).toEqual({ left: 50, width: 25 });
  });

  it('starts at zero for the first axis month', () => {
    expect(spanPercent('2024-01', '2024-03', '2024-01', '2024-12')).toEqual({ left: 0, width: 25 });
  });
});
