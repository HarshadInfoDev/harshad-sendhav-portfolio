import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { Look, Rect, SOFTWARE, StageFrame, StageMessage, StageReply } from './protocol';

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const OFF: Rect = [0, -9999, 1, 1];

/** Without WebGL there is nothing to try; with it, a real graphics card is needed unless forced. */
function canDraw(doc: Document, forced: boolean): boolean {
  const gl = doc
    .createElement('canvas')
    .getContext('webgl2', { failIfMajorPerformanceCaveat: !forced });
  if (!gl) return false;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const card = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
  return forced || !SOFTWARE.test(card);
}

/**
 * The 3D layer. It lies over the headline and under the text, so the portrait stands in front of
 * the name while every word stays real HTML.
 *
 * The page decides where the 3D goes: elements marked data-slot="hero | about | stack | contact"
 * are laid out by CSS, and the wall of blocks travels between them while the visitor scrolls. All
 * drawing happens in a worker. Without WebGL, with reduced motion or on a slow device the same
 * slots show poster images instead (see .slot in styles.scss).
 */
@Component({
  selector: 'app-stage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas aria-hidden="true"></canvas>`,
  styles: `
    canvas {
      position: fixed;
      inset: 0;
      z-index: 1;
      width: 100%;
      height: 100lvh;
      pointer-events: none;
    }
  `,
})
export class Stage {
  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private worker?: Worker;
  private restarted = false;

  constructor() {
    afterNextRender(() => {
      const root = this.doc.documentElement;
      if (!root.classList.contains('js3d')) return;
      setTimeout(() => this.start(innerWidth < 768), 30);
    });
  }

  private start(lite: boolean): void {
    const root = this.doc.documentElement;
    const canvas = this.host.nativeElement.querySelector('canvas')!;
    const mode = new URLSearchParams(location.search).get('stage');
    const life = new AbortController();
    const stop = (reason = '') => {
      life.abort();
      // For support: document.documentElement.dataset.fallback says why the stills are showing.
      if (reason) root.dataset['fallback'] = reason;
      root.classList.remove('js3d', 'stage-live', 'late3d');
      this.worker?.terminate();
      this.worker = undefined;
    };
    // Ask before downloading the engine: without a graphics card the posters are the better page.
    if (!canDraw(this.doc, mode === 'force' || mode === 'still')) return stop('no graphics card');
    let offscreen: OffscreenCanvas;
    try {
      this.worker = new Worker(new URL('./stage.worker', import.meta.url), { type: 'module' });
      offscreen = canvas.transferControlToOffscreen();
    } catch (error) {
      return stop(String(error));
    }
    const send = (message: StageMessage, transfer: Transferable[] = []) =>
      this.worker?.postMessage(message, transfer);
    const look = (): Look => {
      const css = getComputedStyle(root);
      const read = (name: string) => css.getPropertyValue(name).trim();
      return { block: read('--block'), glow: read('--glow'), lit: Number(read('--lit')) };
    };
    const dpr = () => Math.min(devicePixelRatio, lite ? 1.75 : 2);
    this.worker.onerror = (e) => stop(`worker: ${e.message ?? 'failed to load'}`);
    this.worker.onmessage = ({ data }: MessageEvent<StageReply>) => {
      switch (data.type) {
        case 'ready':
          // If the still portrait is already standing in (index.html), the entrance starts from it.
          send({
            type: 'enter',
            entrance: root.classList.contains('late3d') ? 'burst' : 'assemble',
          });
          break;
        case 'drawn':
          root.classList.add('stage-live');
          root.classList.remove('late3d');
          break;
        case 'settled':
          if (mode) root.dataset['stage'] = 'settled';
          if (mode === 'stats') {
            const { frames, mean, worst } = data.times;
            console.info(
              `3D: ${frames} frames, mean ${mean.toFixed(1)} ms, worst ${worst.toFixed(1)} ms`,
            );
          }
          break;
        case 'fail':
          stop(data.reason);
          // Phones drop graphics contexts under pressure. Try once more on a fresh canvas.
          if (data.lost && !this.restarted) {
            this.restarted = true;
            canvas.replaceWith(canvas.cloneNode());
            root.classList.add('js3d', 'late3d');
            setTimeout(() => this.start(lite), 400);
          }
      }
    };
    send(
      {
        type: 'init',
        canvas: offscreen,
        width: canvas.clientWidth,
        height: canvas.clientHeight,
        dpr: dpr(),
        look: look(),
        lite,
        force: mode === 'force' || mode === 'still',
        still: mode === 'still',
        portraits: new URL('portrait/', this.doc.baseURI).href,
      },
      [offscreen],
    );

    let queued = false;
    let shown = true;
    const update = () => {
      queued = false;
      if (mode) delete root.dataset['stage'];
      const frame = this.frame(canvas.clientHeight);
      // Nothing to draw and nothing was drawn: leave the worker asleep.
      if (frame.visible || shown || mode) send(frame);
      shown = frame.visible;
      canvas.style.visibility = shown ? '' : 'hidden';
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    const resize = new ResizeObserver(() => {
      send({ type: 'size', width: canvas.clientWidth, height: canvas.clientHeight, dpr: dpr() });
      queue();
    });
    resize.observe(canvas);
    resize.observe(this.doc.body);
    const theme = new MutationObserver((changes) => {
      send({ type: 'look', look: look() });
      // When the lamp is switched, the light arrives from its button as a wave.
      if (changes.some((c) => c.attributeName === 'data-theme')) {
        const lamp = this.doc.querySelector('.theme')?.getBoundingClientRect();
        if (lamp) send({ type: 'pulse', x: lamp.x + lamp.width / 2, y: lamp.y + lamp.height / 2 });
      }
      queue();
    });
    theme.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-scene'] });
    const passive = { passive: true, signal: life.signal };
    life.signal.addEventListener('abort', () => {
      resize.disconnect();
      theme.disconnect();
    });
    addEventListener('scroll', queue, passive);
    const point = (e: PointerEvent) =>
      send({ type: 'pointer', x: e.clientX, y: e.clientY, on: true });
    addEventListener('pointermove', (e) => e.pointerType === 'mouse' && point(e), passive);
    // A tap or click on the stage itself sends a wave through the blocks. Scrolling does not.
    let down: PointerEvent | undefined;
    addEventListener('pointerdown', (e) => (down = e), passive);
    addEventListener(
      'pointerup',
      (e) => {
        const still = down && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < 10;
        const control = (e.target as Element | null)?.closest?.(
          'a, button, input, summary, .solid',
        );
        if (still && !control) send({ type: 'pulse', x: e.clientX, y: e.clientY });
      },
      passive,
    );
    root.addEventListener(
      'pointerleave',
      () => send({ type: 'pointer', x: 0, y: 0, on: false }),
      passive,
    );
    update();
    this.destroyRef.onDestroy(() => stop());
  }

  private rect(slot: string): Rect {
    const r = this.doc.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect();
    return r ? [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height] : OFF;
  }

  /** Reads the page and decides which scene shows, where, and how far along it is. */
  private frame(vh: number): StageFrame {
    const [hero, about, stack, contact] = ['hero', 'about', 'stack', 'contact'].map((s) =>
      this.rect(s),
    );
    // 0 when a slot is just below the viewport, 1 when it reaches the middle.
    const arrive = ([, cy, , h]: Rect) => clamp((vh + h / 2 - cy) / (vh / 2 + h / 2));
    const between = (a: Rect, b: Rect, w: number) =>
      a.map((v, i) => v + (b[i] - v) * w) as unknown as Rect;
    const seen = ([, cy, , h]: Rect) => cy + h * 0.62 > 0 && cy - h * 0.62 < vh;
    const base = { type: 'frame', scene: 'story', step: 0, spin: 0, closing: 1 } as const;

    if (contact[1] - contact[3] * 0.62 < vh) {
      // On tall screens the page ends before the slot reaches the middle: finish by then.
      const left = this.doc.documentElement.scrollHeight - innerHeight - scrollY;
      const [x, cy, w, h] = contact;
      const end = Math.max(0.2, arrive([x, cy - Math.max(0, left), w, h]));
      return {
        ...base,
        scene: 'closing',
        t: 0,
        rect: contact,
        closing: clamp((arrive(contact) / end) * 1.15),
        visible: seen(contact),
      };
    }
    const toStack = arrive(stack);
    if (toStack > 0) {
      const rect = between(about, stack, toStack);
      return { ...base, t: 1 + toStack, rect, step: this.step(vh), spin: 1, visible: seen(rect) };
    }
    const toAbout = arrive(about);
    const rect = between(hero, about, toAbout);
    const beats = this.doc.getElementById('about')?.getBoundingClientRect();
    const spin = beats ? clamp(-beats.top / Math.max(1, beats.height - vh)) : 0;
    return { ...base, t: toAbout, rect, spin, visible: seen(rect) };
  }

  private step(vh: number): number {
    const centres = [...this.doc.querySelectorAll('[data-layer]')].map((el) => {
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2;
    });
    const line = innerWidth < 960 ? vh * 0.72 : vh / 2;
    const next = centres.findIndex((c) => c > line);
    if (next === 0) return 0;
    if (next < 0) return centres.length - 1;
    const part = (line - centres[next - 1]) / (centres[next] - centres[next - 1]);
    // Hold on each layer, then move quickly to the next.
    const held = clamp((part - 0.3) / 0.4);
    return next - 1 + held * held * (3 - 2 * held);
  }
}
