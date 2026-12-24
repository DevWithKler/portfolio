/** One stage of the illustrative pipeline run shown on the home page. */
export interface Stage {
  name: string;
  tool: string;
  seconds: number;
  cmd: string;
  out: string;
  /** Servers the stage ends with, shown as it scales out. */
  instances?: number;
}

/** Modelled on the DevSecOps CI/CD pipeline project; times and output are illustrative. */
export const STAGES: Stage[] = [
  { name: 'Checkout', tool: 'Git', seconds: 2, cmd: '$ git checkout main', out: 'HEAD is now at a1f3c9e' },
  { name: 'Build', tool: 'Maven · Artifactory', seconds: 48, cmd: '$ mvn -s artifactory.xml package', out: 'BUILD SUCCESS' },
  { name: 'Static analysis', tool: 'SonarQube · Fortify', seconds: 72, cmd: '$ sonar-scanner && sourceanalyzer -scan', out: 'Quality gate passed, 0 critical findings' },
  { name: 'SBOM and dependency scan', tool: 'CycloneDX', seconds: 36, cmd: '$ cdxgen -o bom.json && depscan --bom bom.json', out: 'bom.json written, 0 critical CVEs' },
  { name: 'Publish artifact', tool: 'JFrog Artifactory', seconds: 9, cmd: '$ jf rt upload target/app.war libs-release/', out: 'Uploaded app-1.4.2.war' },
  { name: 'Deploy', tool: 'Terraform · AWS EC2', seconds: 64, cmd: '$ terraform apply -auto-approve', out: 'Apply complete: 3 added, 0 changed', instances: 3 },
  { name: 'Health check', tool: 'curl', seconds: 6, cmd: '$ curl -fsS https://app.internal/health', out: '200 OK in 84 ms' },
];

export const totalSeconds = (stages: Stage[]) => stages.reduce((n, s) => n + s.seconds, 0);

/** 7 -> "7s", 64 -> "1m 04s". */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}
