export interface Skill {
  name: string;
  learning?: boolean;
}

export interface SkillGroup {
  name: string;
  items: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    name: 'CI/CD',
    items: [
      { name: 'Jenkins' },
      { name: 'SonarQube' },
      { name: 'Fortify' },
      { name: 'cdxgen + dep-scan' },
      { name: 'JFrog Artifactory' },
      { name: 'GitHub Actions', learning: true },
    ],
  },
  {
    name: 'Infrastructure as Code',
    items: [{ name: 'Ansible' }, { name: 'Terraform', learning: true }],
  },
  {
    name: 'Cloud',
    items: [
      { name: 'AWS EC2', learning: true },
      { name: 'VPC', learning: true },
      { name: 'Security Groups', learning: true },
      { name: 'IAM', learning: true },
      { name: 'S3', learning: true },
      { name: 'Route 53', learning: true },
    ],
  },
  {
    name: 'Containers',
    items: [{ name: 'Docker' }, { name: 'Kubernetes', learning: true }, { name: 'OpenShift', learning: true }],
  },
  {
    name: 'Monitoring',
    items: [{ name: 'Zabbix' }, { name: 'Nagios' }, { name: 'Prometheus', learning: true }, { name: 'Grafana', learning: true }],
  },
  {
    name: 'OS & Servers',
    items: [
      { name: 'RHEL' },
      { name: 'Apache proxy' },
      { name: 'MySQL Router' },
      { name: 'Redis' },
      { name: 'JBoss' },
      { name: 'JDK' },
    ],
  },
];
