export interface WorkEvent {
  id: string;
  company: string;
  role: string;
  type: 'Full-time' | 'Internship';
  /** YYYY-MM */
  start: string;
  /** YYYY-MM, or null while the job is current. */
  end: string | null;
  period: string;
  summary: string;
}

export const workEvents: WorkEvent[] = [
  {
    id: 'hlb',
    company: 'Hong Leong Bank Berhad',
    role: 'DevOps Engineer',
    type: 'Full-time',
    start: '2025-12',
    end: null,
    period: 'Dec 2025 – Present',
    summary:
      'CI/CD pipelines and infrastructure automation for enterprise banking systems, with Fortify, SonarQube and SBOM scanning built into deployments.',
  },
  {
    id: 'tongle',
    company: 'Tongle',
    role: 'Software Engineering Intern',
    type: 'Internship',
    start: '2024-07',
    end: '2024-09',
    period: 'Jul – Sep 2024',
    summary: 'Found and documented usability bugs across web and mobile apps, and recommended UX improvements.',
  },
];

const index = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
};

/** Months from `start` to `end`, counting both. */
export function monthsBetween(start: string, end: string): number {
  return index(end) - index(start) + 1;
}

export function formatDuration(months: number): string {
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return plural(rest, 'month');
  return rest === 0 ? plural(years, 'year') : `${plural(years, 'year')} ${plural(rest, 'month')}`;
}

export function workDuration(e: WorkEvent, now: Date): string {
  const current = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return formatDuration(monthsBetween(e.start, e.end ?? current));
}

/** Position of a span on a month axis, as left offset and width in percent. */
export function spanPercent(start: string, end: string, axisStart: string, axisEnd: string) {
  const total = monthsBetween(axisStart, axisEnd);
  return {
    left: ((monthsBetween(axisStart, start) - 1) / total) * 100,
    width: (monthsBetween(start, end) / total) * 100,
  };
}
