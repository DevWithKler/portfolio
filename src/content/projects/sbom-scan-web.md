---
title: SBOM and Secret Scanning Website
problem: Before a web or mobile release goes out, someone has to check it for vulnerable libraries and leaked keys. That means several command-line tools, and each one misses something different.
solution: A self-hosted website where you upload a WAR, JAR, APK, AAB, IPA or source ZIP. It lists the libraries inside, finds known vulnerabilities and leaked secrets, and gives a clear pass or fail with the versions to upgrade to.
tools: [Trivy, Betterleaks, CycloneDX, Python, FastAPI, React, TypeScript, PostgreSQL, Docker Compose]
status: in-progress
priority: 2
period: 2026 – Ongoing
start: '2026-12'
---

## Problem

My [earlier SBOM scripts](/projects/sbom-scan) cover Java builds from the command line. They skip mobile apps and do not look for leaked keys. I wanted one place where anyone on a team can drop in a release and see if it is safe to ship, without knowing which scanner to run.

## How it works

<figure>
<svg viewBox="0 0 720 370" role="img" aria-label="A package is uploaded to the website, which saves a job in PostgreSQL. A worker without internet access picks up the job, unpacks the package, lists its libraries, matches them to known vulnerabilities, looks for leaked secrets and saves the report. The website shows the report. A separate updater downloads vulnerability data every 12 hours." font-size="13" style="font-family: inherit"><defs><marker id="sw-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--g2)"/></marker></defs><rect x="18" y="164" width="684" height="104" rx="8" fill="none" stroke="var(--border)"/><g fill="none" stroke="var(--g2)" stroke-width="1.5"><path d="M178,41 C208,41 208,66 236,66" marker-end="url(#sw-arrow)"/><path d="M238,84 C208,84 208,109 180,109" marker-end="url(#sw-arrow)"/><path d="M388,75 H466" marker-end="url(#sw-arrow)" marker-start="url(#sw-arrow)"/><path d="M543,102 V162" marker-end="url(#sw-arrow)" marker-start="url(#sw-arrow)"/><path d="M148,221 H165" marker-end="url(#sw-arrow)"/><path d="M283,221 H300" marker-end="url(#sw-arrow)"/><path d="M418,221 H435" marker-end="url(#sw-arrow)"/><path d="M553,221 H570" marker-end="url(#sw-arrow)"/><path d="M360,304 V250" marker-end="url(#sw-arrow)"/></g><rect x="18" y="16" width="160" height="50" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="98" y="37" text-anchor="middle" fill="var(--text)">Package</text><text x="98" y="55" text-anchor="middle" fill="var(--muted)" font-size="9.5">WAR · JAR · APK · AAB · IPA · ZIP</text><rect x="18" y="84" width="160" height="50" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="98" y="105" text-anchor="middle" fill="var(--text)">Report</text><text x="98" y="123" text-anchor="middle" fill="var(--muted)" font-size="9.5">pass or fail · PDF · SBOM · CSV</text><rect x="238" y="48" width="150" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="313" y="71" text-anchor="middle" fill="var(--text)">Website</text><text x="313" y="89" text-anchor="middle" fill="var(--muted)" font-size="11">React + FastAPI</text><rect x="468" y="48" width="150" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="543" y="71" text-anchor="middle" fill="var(--text)">PostgreSQL</text><text x="543" y="89" text-anchor="middle" fill="var(--muted)" font-size="11">job queue, reports</text><text x="553" y="137" text-anchor="start" fill="var(--muted)" font-size="11">jobs down, results up</text><text x="32" y="184" text-anchor="start" fill="var(--muted)" font-size="11" letter-spacing="1">WORKER, NO INTERNET ACCESS</text><rect x="32" y="194" width="116" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="90" y="217" text-anchor="middle" fill="var(--text)">unpack</text><text x="90" y="235" text-anchor="middle" fill="var(--muted)" font-size="11">archives in archives</text><rect x="167" y="194" width="116" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="225" y="217" text-anchor="middle" fill="var(--text)">list libraries</text><text x="225" y="235" text-anchor="middle" fill="var(--muted)" font-size="11">CycloneDX SBOM</text><rect x="302" y="194" width="116" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="360" y="217" text-anchor="middle" fill="var(--text)">match CVEs</text><text x="360" y="235" text-anchor="middle" fill="var(--muted)" font-size="11">Trivy</text><rect x="437" y="194" width="116" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="495" y="217" text-anchor="middle" fill="var(--text)">find secrets</text><text x="495" y="235" text-anchor="middle" fill="var(--muted)" font-size="11">Betterleaks, Trivy</text><rect x="572" y="194" width="116" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="630" y="217" text-anchor="middle" fill="var(--text)">save report</text><text x="630" y="235" text-anchor="middle" fill="var(--muted)" font-size="11">no secret values</text><rect x="275" y="306" width="170" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="360" y="329" text-anchor="middle" fill="var(--text)">Updater</text><text x="360" y="347" text-anchor="middle" fill="var(--muted)" font-size="11">vulnerability data</text><text x="457" y="338" text-anchor="start" fill="var(--muted)" font-size="11">downloads every 12 hours</text></svg>
<figcaption>The worker opens untrusted files, so it has no route to the internet. A separate updater downloads the vulnerability data and never sees an upload.</figcaption>
</figure>

<figure>
<a href="/projects/sbom-scan-web/report.png"><img src="/projects/sbom-scan-web/report.png" alt="The report for a dummy WAR file: Fail, with 4 leaked secrets and 12 critical vulnerabilities. A table lists each library with its installed version and the version to upgrade to. Past scans are listed on the left." width="1800" height="1125" loading="lazy"></a>
<figcaption>The report starts with the verdict, then what to fix: each library and the version that fixes it. Past scans stay on the left. All files shown are dummy packages with made-up keys.</figcaption>
</figure>

<figure>
<a href="/projects/sbom-scan-web/secrets.png"><img src="/projects/sbom-scan-web/secrets.png" alt="The Secrets tab: an AWS key in a .env file, a GitHub token in a compiled class, a Slack token in a JAR inside the WAR, and the .env file itself. Values are masked." width="1800" height="1125" loading="lazy"></a>
<figcaption>Leaked secrets, including one inside a compiled Java class and one in a JAR within the WAR. Values are masked and never stored.</figcaption>
</figure>

## Supported files

| File | What it is | Libraries it can list |
| --- | --- | --- |
| WAR, EAR | Java web app | Every bundled JAR |
| JAR | Java app or library | Bundled libraries, or the dependencies in its Maven `pom.xml` |
| AAB | Android app bundle | The full list that Google's build tools store in it |
| APK | Android app | Only libraries that leave a version file behind |
| IPA | iOS app | Only frameworks that state their version |
| ZIP | Source code, or several packages | Lock files, `pom.xml` and bundled JARs |

Every type is also checked for leaked keys, tokens, passwords and `.env` files. Adding a lock file to a ZIP with the APK or IPA fills in the missing libraries.

## Approach

- **Unpack first, then scan.** Run directly on a package, Betterleaks reported no leaks. The worker opens every archive inside the archive and extracts text from compiled code, so hidden keys show up.
- **Mobile apps need their own reader.** Trivy finds nothing in an APK, AAB or IPA by itself. An AAB holds a full list of its libraries, so the worker reads that list and passes it to Trivy.
- **One release rule.** Any leaked secret, or any critical vulnerability that already has a fix, fails the package.
- **Says what it could not check.** An APK or IPA does not name all its libraries. A "Not checked" tab lists the gaps, so a clean report is not mistaken for proof.
- **Secret values are never stored.** Only the type, the place, a masked form and a keyed fingerprint are kept. False alarms can be marked as not a secret.
- **Safe to run.** Containers for the website and the scanner are read-only with no extra privileges, and image versions are pinned by digest.

## Outcome

Runs locally with Docker Compose, and every report can be downloaded as a PDF, a CycloneDX SBOM or a CSV file. Next is testing with real release builds of an AAB and an IPA.
