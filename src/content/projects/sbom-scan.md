---
title: SBOM and Vulnerability Scanning for Java Builds
problem: Java releases ship as WAR and JAR files full of third-party libraries, and nobody could easily say which library versions are inside or which have known CVEs.
solution: One script builds a CycloneDX SBOM for every WAR, JAR or ZIP in an input folder and scans it with OWASP dep-scan against a local vulnerability database. A verify step then checks that every result is complete.
tools: [cdxgen, OWASP dep-scan, CycloneDX, Docker, Bash, Python, Maven]
status: live
priority: 3
period: Sep – Dec 2026
start: '2026-09'
---

## Problem

At work, releases arrive as built WAR and JAR files, often without their source. To know whether a release is safe, you need two things: a list of every library inside it (an SBOM), and which of those libraries have known vulnerabilities. Off-the-shelf tools miss a lot on built Java files. A fat jar shows up as one component instead of dozens, and a thin jar shows up with no dependencies at all.

## How it works

<figure>
<svg viewBox="0 0 720 300" role="img" aria-label="WAR, JAR and ZIP files in the Input folder are prepared, turned into an SBOM by cdxgen, corrected by helper scripts, then scanned by dep-scan against a local vulnerability database. Reports go to the output folder and a verify step checks them. APK, AAB and IPA files are skipped." font-size="13" style="font-family: inherit"><defs><marker id="sb-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--g2)"/></marker></defs><g fill="none" stroke="var(--g2)" stroke-width="1.5"><path d="M138,135 H166" marker-end="url(#sb-arrow)"/><path d="M290,135 H318" marker-end="url(#sb-arrow)"/><path d="M418,135 H443" marker-end="url(#sb-arrow)"/><path d="M575,135 H598" marker-end="url(#sb-arrow)"/><path d="M650,76 V108" marker-end="url(#sb-arrow)"/><path d="M650,162 V218" marker-end="url(#sb-arrow)"/><path d="M570,245 H512" marker-end="url(#sb-arrow)"/></g><path d="M78,162 V218" fill="none" stroke="var(--border)" stroke-width="1.5" stroke-dasharray="4 4"/><text x="18" y="96" fill="var(--muted)" font-size="11" letter-spacing="1">INPUT</text><rect x="18" y="108" width="120" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="78" y="130" text-anchor="middle" fill="var(--text)">Input/</text><text x="78" y="148" text-anchor="middle" fill="var(--muted)" font-size="11">WAR · JAR · ZIP</text><rect x="168" y="108" width="122" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="229" y="130" text-anchor="middle" fill="var(--text)">prepare</text><text x="229" y="148" text-anchor="middle" fill="var(--muted)" font-size="11">unzip, thin-jar pom</text><rect x="320" y="108" width="98" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="369" y="130" text-anchor="middle" fill="var(--text)">cdxgen</text><text x="369" y="148" text-anchor="middle" fill="var(--muted)" font-size="11">SBOM</text><rect x="445" y="108" width="130" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="510" y="130" text-anchor="middle" fill="var(--text)">fix-ups</text><text x="510" y="148" text-anchor="middle" fill="var(--muted)" font-size="11">shaded jars, jar IDs</text><rect x="600" y="108" width="100" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="650" y="130" text-anchor="middle" fill="var(--text)">dep-scan</text><text x="650" y="148" text-anchor="middle" fill="var(--muted)" font-size="11">CVE match</text><rect x="570" y="22" width="130" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="635" y="44" text-anchor="middle" fill="var(--text)">vulnerability db</text><text x="635" y="62" text-anchor="middle" fill="var(--muted)" font-size="11">fetch-vdb.sh</text><rect x="570" y="220" width="130" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="635" y="242" text-anchor="middle" fill="var(--text)">output/</text><text x="635" y="260" text-anchor="middle" fill="var(--muted)" font-size="11">SBOM + reports</text><rect x="320" y="220" width="190" height="54" rx="8" fill="var(--bg)" stroke="var(--border)"/><text x="415" y="242" text-anchor="middle" fill="var(--text)">verify</text><text x="415" y="260" text-anchor="middle" fill="var(--muted)" font-size="11">PASS / WARN / FAIL table</text><rect x="18" y="220" width="120" height="54" rx="8" fill="var(--bg)" stroke="var(--border)" stroke-dasharray="4 4"/><text x="78" y="242" text-anchor="middle" fill="var(--muted)">APK · AAB · IPA</text><text x="78" y="260" text-anchor="middle" fill="var(--muted)" font-size="11">skipped</text></svg>
<figcaption>Each file is scanned in its own work folder. cdxgen and dep-scan run in Docker; the helper scripts fill the gaps they leave on built Java files.</figcaption>
</figure>

<figure>
<img src="/portfolio/projects/sbom-scan/report.png" alt="The dep-scan HTML report for a demo WAR: 35 vulnerabilities, listed per library with CVE, fix version, severity and score, starting with jackson-databind 2.11.4." width="1440" height="900" loading="lazy">
<figcaption>The report for a demo WAR built from public open-source libraries: 7 components, 35 known vulnerabilities, each with its fix version.</figcaption>
</figure>

## Approach

- **One command.** Put files in `Input/` and run `generate-sbom-report.sh`. Each file gets its own report in `output/`.
- **WAR files:** every jar in `WEB-INF/lib` is identified separately.
- **Fat (shaded) jars:** cdxgen reports a fat jar as one component, and sometimes names the whole app after a single library inside it. A helper reads the `pom.properties` the shade plugin keeps for each bundled library and lists each one.
- **Thin jars:** these contain no dependencies, so the scan alone finds nothing. Maven stores the project's `pom.xml` inside the jar, so the script extracts it and uses it as the dependency list. On a real thin jar this went from 1 component and 0 vulnerabilities to 6 components and 11 vulnerabilities.
- **Jar identity:** jars are looked up by SHA-1 on Maven Central, so each gets a name the vulnerability database recognises. If Central is down or rate-limiting, the scan warns instead of silently skipping the step.
- **dep-scan crash:** dep-scan crashed when one CVE affected two library versions. A small wrapper fixes this in memory, without modifying the tool.
- **Verification:** a verify script checks every SBOM against the CycloneDX schema, looks for components without versions, and confirms the reports exist. It writes a PASS / WARN / FAIL table.

## Testing

Tested each input type on real build files:

- WAR: 115 components, 49 vulnerabilities
- Fat jar: 65 components, 98 vulnerabilities
- Thin jar: 6 components, 11 vulnerabilities
- ZIP of jars: 66 components, 98 vulnerabilities

Android (APK, AAB) and iOS (IPA) apps are out of scope for now. The current cdxgen release crashes on Android SBOMs. Even with that fixed, most third-party libraries are compiled into the app with no version information, so a clean report could not be trusted.

## Outcome

Used at work to produce SBOMs and vulnerability reports for Java releases. A report lists each vulnerable library with the version that fixes it.
