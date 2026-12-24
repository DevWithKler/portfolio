import { STAGES, formatDuration, totalSeconds } from '../lib/pipeline';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Real seconds become this many milliseconds on screen, plus a floor per stage. */
const MS_PER_SECOND = 11;
const STAGE_FLOOR_MS = 320;

/** Plays the illustrative pipeline run. The server-rendered panel already shows the finished run. */
export function initPipelineRun() {
  const root = document.querySelector<HTMLElement>('[data-run]');
  if (!root) return;
  const rows = [...root.querySelectorAll<HTMLElement>('[data-stage]')];
  const dot = root.querySelector<HTMLElement>('[data-run-dot]');
  const status = root.querySelector<HTMLElement>('[data-run-status]');
  const elapsedEl = root.querySelector<HTMLElement>('[data-run-elapsed]');
  const bar = root.querySelector<HTMLElement>('[data-run-bar]');
  const log = root.querySelector<HTMLElement>('[data-log]');
  const replay = root.querySelector<HTMLButtonElement>('[data-run-replay]');
  const light = (name: string, lit: boolean) =>
    document.querySelectorAll<HTMLElement>(`[data-light="${name}"]`).forEach((el) => (el.dataset.lit = String(lit)));
  const deployIndex = STAGES.findIndex((s) => s.instances);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const total = totalSeconds(STAGES);
  let run = 0;

  const pushLog = (line: string) => {
    if (!log) return;
    const div = document.createElement('div');
    div.className = line.startsWith('$') ? 'cmd' : 'out';
    div.textContent = line;
    log.append(div);
    while (log.children.length > 4) log.firstElementChild?.remove();
  };
  const setProgress = (done: number) => {
    bar?.style.setProperty('--p', `${(done / total) * 100}%`);
    if (elapsedEl) elapsedEl.textContent = formatDuration(done);
  };

  const play = async () => {
    const id = ++run;
    if (replay) replay.hidden = true;
    light('automate', false);
    light('scale', false);
    rows.forEach((r) => (r.dataset.state = 'queued'));
    if (log) log.replaceChildren();
    if (dot) dot.dataset.state = 'running';
    if (status) status.textContent = 'Running ·';
    rows.forEach((r) => {
      const t = r.querySelector<HTMLElement>('[data-time]');
      if (t) t.textContent = '';
    });
    setProgress(0);

    await sleep(500);
    let done = 0;
    for (const [i, stage] of STAGES.entries()) {
      if (id !== run) return;
      const row = rows[i];
      const timeEl = row.querySelector<HTMLElement>('[data-time]');
      row.dataset.state = 'running';
      if (i === 0) light('automate', true);
      pushLog(stage.cmd);
      const duration = STAGE_FLOOR_MS + stage.seconds * MS_PER_SECOND;
      const start = performance.now();
      while (performance.now() - start < duration) {
        if (id !== run) return;
        const frac = (performance.now() - start) / duration;
        setProgress(done + stage.seconds * frac);
        if (timeEl) timeEl.textContent = formatDuration(stage.seconds * frac);
        await sleep(50);
      }
      done += stage.seconds;
      setProgress(done);
      row.dataset.state = 'passed';
      if (timeEl) timeEl.textContent = timeEl.dataset.time ?? '';
      pushLog(stage.out);
      if (i === deployIndex) light('scale', true);
    }
    if (dot) dot.dataset.state = 'passed';
    if (status) status.textContent = 'Passed in';
    if (replay) replay.hidden = false;
  };

  replay?.addEventListener('click', () => void play());
  // Start the first run when the panel is on screen, so phone visitors who scroll to it still see it play.
  if (!('IntersectionObserver' in window)) return void play();
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        void play();
      }
    },
    { threshold: 0.4 },
  );
  io.observe(root);
}
