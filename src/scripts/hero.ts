import type { HeroScene } from './hero-scene';

interface Segment {
  el: HTMLElement;
  text: string;
  line: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Types the hero headline into the page while the 3D typist presses the matching keys. */
export async function initHero() {
  const title = document.querySelector<HTMLElement>('[data-hero-title]');
  if (!title) return;
  const stage = document.querySelector<HTMLElement>('[data-hero-stage]');
  const canvas = stage?.querySelector('canvas') ?? null;

  const segments: Segment[] = [...title.querySelectorAll<HTMLElement>('[data-type]')].map((el) => ({
    el,
    text: el.textContent ?? '',
    line: Number(el.dataset.line ?? 0),
  }));
  const lineCount = Math.max(...segments.map((s) => s.line)) + 1;
  const fullLines = Array.from({ length: lineCount }, (_, i) =>
    segments.filter((s) => s.line === i).map((s) => s.text).join(''),
  );
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const showAll = () => segments.forEach((s) => (s.el.textContent = s.text));

  if (!reduce) segments.forEach((s) => (s.el.textContent = ''));

  let scene: HeroScene | null = null;
  let typed: string[] = fullLines.map(() => '');
  let caretOn = true;
  const loadScene = async () => {
    if (!stage || !canvas) return;
    try {
      stage.hidden = false;
      const { createHeroScene } = await import('./hero-scene');
      scene = createHeroScene(canvas, stage, !reduce);
    } catch {
      scene = null;
    }
    if (!scene) stage.hidden = true;
    else scene.setScreen(reduce ? fullLines : typed.filter((_, i) => i <= lastLine), caretOn);
  };
  let lastLine = 0;

  if (reduce) {
    await loadScene();
    showAll();
    scene?.setScreen(fullLines, false);
    return;
  }
  void loadScene();

  title.setAttribute('aria-label', fullLines.join(' '));
  segments.forEach((s) => s.el.setAttribute('aria-hidden', 'true'));
  const caret = document.createElement('span');
  caret.className = 'caret';
  caret.setAttribute('aria-hidden', 'true');

  let run = 0;
  const typeAll = async () => {
    const id = ++run;
    segments.forEach((s) => (s.el.textContent = ''));
    typed = fullLines.map(() => '');
    lastLine = 0;
    scene?.setScreen([''], true);
    await sleep(500);
    for (const seg of segments) {
      let n = 0;
      for (const ch of seg.text) {
        if (id !== run) return;
        n += ch.length;
        seg.el.textContent = seg.text.slice(0, n);
        seg.el.append(caret);
        typed[seg.line] += ch;
        lastLine = seg.line;
        scene?.press(ch);
        scene?.setScreen(typed.slice(0, seg.line + 1), true);
        await sleep(ch === ' ' ? 110 : 55 + Math.random() * 70);
      }
      await sleep(seg.line < lineCount - 1 ? 260 : 120);
    }
  };

  stage?.addEventListener('click', () => void typeAll());
  void typeAll();
}
