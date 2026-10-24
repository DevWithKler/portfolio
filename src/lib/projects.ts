export type Status = 'live' | 'in-progress' | 'planned';

export interface ProjectData {
  title: string;
  problem: string;
  solution: string;
  tools: string[];
  status: Status;
  priority: number;
  repo?: string;
}

export interface Project {
  id: string;
  data: ProjectData;
}

export function sortProjects(list: Project[]): Project[] {
  return [...list].sort((a, b) => a.data.priority - b.data.priority);
}

const labels: Record<Status, string> = {
  live: 'Live',
  'in-progress': 'In progress',
  planned: 'Planned',
};

export function statusLabel(s: Status): string {
  return labels[s];
}
