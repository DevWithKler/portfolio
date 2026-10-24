import { describe, expect, it } from 'vitest';
import { sortProjects, statusLabel, type Project } from './projects';

const p = (id: string, priority: number): Project => ({
  id,
  data: { title: id, problem: '', solution: '', tools: [], status: 'planned', priority, period: '' },
});

describe('sortProjects', () => {
  it('orders by ascending priority', () => {
    const out = sortProjects([p('c', 3), p('a', 1), p('b', 2)]);
    expect(out.map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });

  it('does not mutate its input', () => {
    const input = [p('c', 3), p('a', 1)];
    sortProjects(input);
    expect(input.map((x) => x.id)).toEqual(['c', 'a']);
  });
});

describe('statusLabel', () => {
  it('maps each status to a display label', () => {
    expect(statusLabel('live')).toBe('Completed');
    expect(statusLabel('in-progress')).toBe('In progress');
    expect(statusLabel('planned')).toBe('Planned');
  });
});
