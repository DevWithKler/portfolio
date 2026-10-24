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
}

export const careerEvents: TimelineEvent[] = [
  {
    id: 'education',
    start: '2021-04',
    label: 'BSc Computer Science, University of Southampton Malaysia',
    period: 'Apr 2021 – Jun 2025',
    kind: 'education',
    href: '/about#education',
  },
  {
    id: 'tongle',
    start: '2024-07',
    label: 'Software Engineering Intern, Tongle',
    period: 'Jul – Sep 2024',
    kind: 'work',
    href: '/about#experience',
  },
  {
    id: 'hlb',
    start: '2025-12',
    label: 'DevOps Engineer, Hong Leong Bank',
    period: 'Dec 2025 – Present',
    kind: 'work',
    href: '/about#experience',
  },
];

/** Career and project events in date order; planned projects come last, by priority. */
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
  });
  const dated = [
    ...career.map((event) => ({ event, priority: 0 })),
    ...done.map((p) => ({ event: toEvent(p), priority: p.data.priority })),
  ].sort((a, b) => a.event.start.localeCompare(b.event.start) || a.priority - b.priority);
  const upcoming = [...planned].sort((a, b) => a.data.priority - b.data.priority).map(toEvent);
  return [...dated.map((d) => d.event), ...upcoming];
}
