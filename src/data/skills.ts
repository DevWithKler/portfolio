export interface Skill {
  name: string;
  learning?: boolean;
}

export interface SkillGroup {
  name: string;
  items: Skill[];
}

const list = (names: string[]): Skill[] => names.map((name) => ({ name }));

export const skillGroups: SkillGroup[] = [
  {
    name: 'DevOps & Cloud',
    items: list([
      'Jenkins',
      'Ansible',
      'Terraform',
      'Docker',
      'AWS EC2',
      'VPC',
      'IAM',
      'S3',
      'Route 53',
      'Security Groups',
      'Kubernetes (EKS)',
      'Linux (RHEL)',
      'Apache proxy',
      'Redis',
      'MySQL',
      'JBoss',
    ]),
  },
  {
    name: 'DevSecOps & Security',
    items: list(['SonarQube', 'Fortify', 'SBOM scanning', 'Dependency scanning', 'JFrog Artifactory']),
  },
  { name: 'Monitoring', items: list(['Zabbix', 'Nagios']) },
  {
    name: 'Development',
    items: list(['React', 'Node.js', 'Express.js', 'Tailwind CSS', 'Flutter', 'Python', 'Java', 'JavaScript', 'Haskell', 'C++']),
  },
  { name: 'AI / ML', items: list(['TensorFlow', 'PyTorch']) },
  { name: 'Other Tools', items: list(['Git', 'GitHub', 'Figma', 'Firebase', 'Unity']) },
];
