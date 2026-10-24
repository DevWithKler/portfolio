import { describe, expect, it } from 'vitest';
import type { Project } from './projects';
import { buildTimeline, type TimelineEvent } from './timeline';

const proj = (id: string, priority: number, status: Project['data']['status'], start?: string): Project => ({
  id,
  data: { title: id, problem: '', solution: '', tools: [], status, priority, period: `p-${id}`, start },
});

const career: TimelineEvent[] = [
  { id: 'uni', start: '2021-04', label: 'Uni', period: '2021', kind: 'education' },
  { id: 'job', start: '2025-12', label: 'Job', period: '2025', kind: 'work' },
];

describe('buildTimeline', () => {
  it('merges career and projects ordered by start date', () => {
    const out = buildTimeline([proj('late', 1, 'live', '2026'), proj('early', 2, 'live', '2024-10')], career);
    expect(out.map((e) => e.id)).toEqual(['uni', 'early', 'job', 'late']);
  });

  it('breaks start-date ties by project priority', () => {
    const out = buildTimeline([proj('b', 2, 'live', '2026'), proj('a', 1, 'in-progress', '2026')], []);
    expect(out.map((e) => e.id)).toEqual(['a', 'b']);
  });

  it('puts planned projects last, in priority order', () => {
    const out = buildTimeline([proj('p2', 6, 'planned'), proj('done', 1, 'live', '2026'), proj('p1', 5, 'planned')], career);
    expect(out.map((e) => e.id)).toEqual(['uni', 'job', 'done', 'p1', 'p2']);
  });

  it('links project events to their detail page and carries status', () => {
    const [e] = buildTimeline([proj('x', 1, 'live', '2026')], []);
    expect(e).toMatchObject({ kind: 'project', href: '/projects/x', status: 'live', period: 'p-x' });
  });
});
