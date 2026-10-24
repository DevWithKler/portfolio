import type { HeroScene } from './hero-scene';

interface Segment {
  el: HTMLElement;
  text: string;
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
  }));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const showAll = () => segments.forEach((s) => (s.el.textContent = s.text));
  if (!reduce) segments.forEach((s) => (s.el.textContent = ''));

  let scene: HeroScene | null = null;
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
  };

  if (reduce) {
    await loadScene();
    showAll();
    return;
  }
  void loadScene();

  title.setAttribute('aria-label', segments.map((s) => s.text).join('').replace(/\s+/g, ' ').trim());
  segments.forEach((s) => s.el.setAttribute('aria-hidden', 'true'));
  const caret = document.createElement('span');
  caret.className = 'caret';
  caret.setAttribute('aria-hidden', 'true');

  let run = 0;
  const typeAll = async () => {
    const id = ++run;
    segments.forEach((s) => (s.el.textContent = ''));
    await sleep(500);
    for (const seg of segments) {
      let n = 0;
      for (const ch of seg.text) {
        if (id !== run) return;
        n += ch.length;
        seg.el.textContent = seg.text.slice(0, n);
        seg.el.append(caret);
        scene?.press(ch);
        await sleep(ch === ' ' ? 110 : 55 + Math.random() * 70);
      }
      await sleep(seg.el.nextElementSibling?.tagName === 'BR' ? 300 : 40);
    }
  };

  stage?.addEventListener('click', () => void typeAll());
  void typeAll();
}
