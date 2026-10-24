import type { Project, Status } from './projects';

export type TimelineKind = 'education' | 'work' | 'project';

export interface TimelineEvent {
  id: string;
  /** YYYY or YYYY-MM; sorts lexicographically. */
  start: string;
  label: string;
  period: string;
  kind: TimelineKind;
  status?: Status;
  href?: string;
  /** One-line outcome and the first few tools, shown on the card. */
  summary?: string;
  tools?: string[];
}

/** Events in date order; planned projects come last, by priority. */
export function buildTimeline(projects: Project[], career: TimelineEvent[]): TimelineEvent[] {
  const done = projects.filter((p) => p.data.status !== 'planned');
  const planned = projects.filter((p) => p.data.status === 'planned');
  const toEvent = (p: Project): TimelineEvent => ({
    id: p.id,
    start: p.data.start ?? '',
    label: p.data.title,
    period: p.data.period,
    kind: 'project',
    status: p.data.status,
    href: `/projects/${p.id}`,
    summary: p.data.solution,
    tools: p.data.tools.slice(0, 3),
  });
  const dated = [
    ...career.map((event) => ({ event, priority: 0 })),
    ...done.map((p) => ({ event: toEvent(p), priority: p.data.priority })),
  ].sort((a, b) => a.event.start.localeCompare(b.event.start) || a.priority - b.priority);
  const upcoming = [...planned].sort((a, b) => a.data.priority - b.data.priority).map(toEvent);
  return [...dated.map((d) => d.event), ...upcoming];
}
