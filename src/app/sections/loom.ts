import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { LOOM, WORKS, WorkId } from '../data/profile';

interface Thread {
  /** Fixed coordinate, start and end along the other axis. */
  at: number;
  from: number;
  to: number;
  /** Where it was plucked, how far, and when. */
  pluck: number;
  amp: number;
  time: number;
}

/**
 * The skills loom. Rows are technologies, columns are projects, and a knot means "used here". It is
 * a real table; the threads are drawn over it and vibrate when the pointer crosses them.
 */
@Component({
  selector: 'app-loom',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(pointermove)': 'cross($event)' },
  template: `
    <div class="frame" #frame>
      <canvas #canvas aria-hidden="true"></canvas>
      <table>
        <caption class="sr">
          Technologies and the projects they were used in
        </caption>
        <thead>
          <tr>
            <td></td>
            @for (work of works; track work.id) {
              <th scope="col" [class.on]="isWorkOn(work.id)">
                <button
                  type="button"
                  [attr.aria-pressed]="picked().work === work.id"
                  (click)="pick({ work: work.id })"
                >
                  <span>{{ work.label }}</span>
                </button>
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows; track row.tech) {
            <tr [class.on]="isTechOn(row.works, row.tech)">
              <th scope="row">
                <button
                  type="button"
                  [attr.aria-pressed]="picked().tech === row.tech"
                  (click)="pick({ tech: row.tech })"
                >
                  {{ row.tech }}
                </button>
              </th>
              @for (work of works; track work.id) {
                <td>
                  @if (row.works.includes(work.id)) {
                    <i class="knot" [class.on]="isKnotOn(row.tech, work.id)"></i
                    ><span class="sr">Used</span>
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
    <div class="note" aria-live="polite">
      <h3>{{ note().title }}</h3>
      <p class="lede">{{ note().text }}</p>
      <ul class="bullets">
        @for (item of note().items; track item) {
          <li>{{ item }}</li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 2.5rem clamp(2rem, 5vw, 6rem);
    }
    .frame {
      position: relative;
      --col: clamp(1.625rem, 7.2vw, 5.5rem);
    }
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    table {
      position: relative;
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    thead td {
      width: 31%;
    }
    @media (min-width: 23rem) {
      thead td {
        width: 38%;
      }
    }
    th,
    td {
      padding: 0;
      font-weight: 400;
      text-align: left;
    }
    tbody td {
      text-align: center;
      line-height: 0;
    }
    button {
      border: 0;
      background: none;
      cursor: pointer;
      color: var(--ink-2);
      text-align: left;
      line-height: 1.1;
    }
    tbody button {
      width: 100%;
      min-height: 2.875rem;
      padding: 0.25rem 0.75rem 0.125rem 0;
      font-size: clamp(1rem, 1.5vw, 1.375rem);
      font-weight: 500;
    }
    button:hover {
      color: var(--ink);
    }
    button[aria-pressed='true'] {
      color: var(--ink);
      font-weight: 750;
      text-decoration: underline;
      text-decoration-thickness: 3px;
      text-decoration-color: var(--light);
      text-underline-offset: 0.22em;
    }
    thead th {
      height: 7rem;
      vertical-align: bottom;
    }
    thead button {
      display: grid;
      justify-items: center;
      align-items: end;
      width: 100%;
      height: 100%;
      padding: 0 0 0.75rem;
      font-size: 1rem;
      font-weight: 500;
    }
    thead span {
      writing-mode: vertical-rl;
      rotate: 180deg;
      white-space: nowrap;
    }
    .knot {
      display: inline-block;
      position: relative;
      width: clamp(1rem, 1.7vw, 1.5rem);
      aspect-ratio: 1;
      background: var(--lacquer);
      box-shadow:
        inset 0 2px 0 rgb(255 255 255 / 0.3),
        0 0.3125rem 0 var(--lacquer-2),
        0 0.6875rem 0.75rem var(--shadow);
      translate: 0 -0.125rem;
      transition:
        background 0.25s,
        translate 0.25s var(--ease),
        box-shadow 0.25s var(--ease);
    }
    .knot.on {
      background: var(--mark);
      translate: 0 -0.4375rem;
      box-shadow:
        inset 0 2px 0 rgb(255 255 255 / 0.5),
        0 0.625rem 0 var(--lacquer-2),
        0 1.125rem 0.875rem var(--shadow);
    }
    /* Below wide screens the answer stays in view at the foot of the loom. */
    .note {
      position: sticky;
      bottom: 0;
      z-index: 1;
      min-height: 11rem;
      margin-inline: calc(var(--gutter) * -1);
      padding: 1.25rem var(--gutter) 1.5rem;
      background: var(--stage-2);
      border-top: 3px solid transparent;
      border-image: repeating-linear-gradient(
          90deg,
          var(--ink) 0 1.125rem,
          transparent 1.125rem 1.75rem
        )
        3;
    }
    .note .lede {
      margin-block: 0.5rem 0;
    }
    .note .bullets {
      display: none;
    }
    @media (min-width: 48rem) {
      thead td {
        width: 30%;
      }
      thead th {
        height: 3.5rem;
      }
      thead button {
        padding-inline: 0.125rem;
      }
      thead span {
        writing-mode: horizontal-tb;
        rotate: none;
        white-space: normal;
        text-align: center;
      }
      tbody button {
        min-height: 3.375rem;
      }
    }
    @media (min-width: 72rem) {
      :host {
        grid-template-columns: minmax(0, 2.35fr) minmax(0, 1fr);
        align-items: start;
      }
      .note {
        top: calc(var(--head) + 3rem);
        bottom: auto;
        margin: 0;
        padding: 3.5rem 0 0;
        background: none;
        border: 0;
      }
      .note .lede {
        margin-block: 0.75rem 1.25rem;
      }
      .note .bullets {
        display: grid;
      }
    }
    @media print {
      canvas,
      .note {
        display: none;
      }
      .knot {
        print-color-adjust: exact;
      }
    }
  `,
})
export class Loom {
  protected readonly rows = LOOM;
  protected readonly works = WORKS;
  protected readonly picked = signal<{ tech?: string; work?: WorkId }>({ tech: 'C# and .NET' });

  protected readonly note = computed(() => {
    const { tech, work } = this.picked();
    if (tech) {
      const row = LOOM.find((r) => r.tech === tech)!;
      return {
        title: tech,
        text: row.note,
        items: WORKS.filter((w) => row.works.includes(w.id)).map((w) => w.full),
      };
    }
    const item = WORKS.find((w) => w.id === work)!;
    const used = LOOM.filter((r) => r.works.includes(item.id)).map((r) => r.tech);
    return {
      title: item.label,
      text: `${item.full}. Woven from ${used.length} of these threads:`,
      items: used,
    };
  });

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');
  private weft: Thread[] = [];
  private warp: Thread[] = [];
  private last?: { x: number; y: number };
  private raf = 0;
  private calm = true;

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const resize = new ResizeObserver(() => this.measure());
      resize.observe(this.frame().nativeElement);
      const theme = new MutationObserver(() => this.wake());
      theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
      document.fonts?.ready.then(() => this.measure());
      destroy.onDestroy(() => {
        resize.disconnect();
        theme.disconnect();
        cancelAnimationFrame(this.raf);
      });
    });
  }

  protected pick(choice: { tech?: string; work?: WorkId }): void {
    this.picked.set(choice);
    this.wake();
  }

  protected isTechOn(works: WorkId[], tech: string): boolean {
    const p = this.picked();
    return p.tech === tech || (!!p.work && works.includes(p.work));
  }
  protected isWorkOn(work: WorkId): boolean {
    return this.picked().work === work;
  }
  protected isKnotOn(tech: string, work: WorkId): boolean {
    const p = this.picked();
    return p.tech === tech || p.work === work;
  }

  /** Plucks every thread between the last pointer position and this one. */
  protected cross(event: PointerEvent): void {
    if (this.calm) return;
    const box = this.frame().nativeElement.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const from = this.last ?? { x, y };
    this.last = { x, y };
    const now = performance.now();
    const pluck = (threads: Thread[], a: number, b: number, along: number) => {
      for (const t of threads) {
        if ((a - t.at) * (b - t.at) >= 0 || along < t.from || along > t.to) continue;
        t.amp = Math.max(-9, Math.min(9, (b - a) * 0.7));
        t.pluck = along;
        t.time = now;
      }
    };
    pluck(this.weft, from.y, y, x);
    pluck(this.warp, from.x, x, y);
    this.wake();
  }

  private measure(): void {
    const frame = this.frame().nativeElement;
    const box = frame.getBoundingClientRect();
    const canvas = this.canvas().nativeElement;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = box.width * dpr;
    canvas.height = box.height * dpr;
    const rest = { pluck: 0, amp: 0, time: 0 };
    const rows = [...frame.querySelectorAll('tbody tr')];
    this.weft = rows.map((row) => {
      const r = row.getBoundingClientRect();
      const first = row.children[1].getBoundingClientRect();
      return {
        ...rest,
        at: r.top - box.top + r.height / 2,
        from: first.left - box.left,
        to: box.width,
      };
    });
    this.warp = [...frame.querySelectorAll('thead th')].map((cell) => {
      const r = cell.getBoundingClientRect();
      return {
        ...rest,
        at: r.left - box.left + r.width / 2,
        from: r.bottom - box.top,
        to: box.height,
      };
    });
    this.wake();
  }

  private wake(): void {
    this.raf ||= requestAnimationFrame((now) => this.draw(now));
  }

  private draw(now: number): void {
    this.raf = 0;
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(devicePixelRatio, 2);
    const css = getComputedStyle(document.documentElement);
    const line = css.getPropertyValue('--line');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineWidth = 2;
    ctx.strokeStyle = line;
    let moving = false;

    const offset = (t: Thread, along: number) => {
      const age = (now - t.time) / 1000;
      if (!t.amp || age > 1.1) return 0;
      moving = true;
      const side =
        along < t.pluck
          ? (along - t.from) / (t.pluck - t.from || 1)
          : (t.to - along) / (t.to - t.pluck || 1);
      return t.amp * Math.sin(Math.max(0, side) * 1.57) * Math.cos(age * 62) * Math.exp(-age * 4.5);
    };
    const run = (t: Thread, across: boolean, gaps: number[]) => {
      const stops = [t.from, ...gaps.flatMap((g) => [g - 7, g + 7]), t.to];
      ctx.beginPath();
      for (let i = 0; i < stops.length; i += 2) {
        for (let s = stops[i], start = true; ; s = Math.min(s + 14, stops[i + 1]), start = false) {
          const d = t.at + offset(t, s);
          if (start) across ? ctx.moveTo(s, d) : ctx.moveTo(d, s);
          else across ? ctx.lineTo(s, d) : ctx.lineTo(d, s);
          if (s >= stops[i + 1]) break;
        }
      }
      ctx.stroke();
    };
    // Plain weave: at every crossing one thread passes under the other.
    this.warp.forEach((t, c) =>
      run(
        t,
        false,
        this.weft.filter((_, r) => (r + c) % 2 === 0).map((w) => w.at),
      ),
    );
    this.weft.forEach((t, r) =>
      run(
        t,
        true,
        this.warp.filter((_, c) => (r + c) % 2 === 1).map((w) => w.at),
      ),
    );
    // The chosen thread runs over all others.
    const { tech, work } = this.picked();
    const chosen = tech
      ? this.weft[LOOM.findIndex((r) => r.tech === tech)]
      : this.warp[WORKS.findIndex((w) => w.id === work)];
    ctx.strokeStyle = css.getPropertyValue('--mark');
    ctx.lineWidth = 4;
    if (chosen) run(chosen, !!tech, []);
    if (moving) this.wake();
  }
}
