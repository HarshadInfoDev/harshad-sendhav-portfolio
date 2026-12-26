import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';

const COLS = 13;
const ROWS = 12;
const STEP_MS = 34;
const PRESS_MS = 420;

/** Row and column are zero-based here and one-based in the text. */
const PROBLEMS = [
  { row: 3, col: 5, place: 'Row 4, due date', reason: 'earlier than the invoice date' },
  { row: 6, col: 10, place: 'Row 7, tax amount', reason: 'does not match the tax rate' },
  { row: 9, col: 2, place: 'Row 10, customer code', reason: 'not in the customer list' },
];

/**
 * India Accounts Receivable: a bulk upload as a slab of 156 blocks.
 * The 153 sound cells are drawn flat in one layer with skewed side faces, which costs
 * the browser far less than 156 real boxes. The three failures are real CSS 3D pillars.
 */
@Component({
  selector: 'app-demo-validate',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame">
      <div class="head">
        <p class="count">
          <span class="big" [class.long]="big() > 9">{{ big() }}</span>
          <span class="unit">{{ unit() }}</span>
        </p>
        <button
          type="button"
          class="btn ghost small"
          [attr.aria-disabled]="busy()"
          (click)="check()"
        >
          Check the file
        </button>
      </div>

      <div class="scene">
        <div class="slab" [class.level]="done()">
          <i class="cast"></i>
          <i class="base"></i>
          <i class="base-front"></i>
          <i class="base-right"></i>
          <div class="cells" [class.wave]="busy()" aria-hidden="true">
            @for (d of cells; track $index) {
              <i [style.--d]="d"></i>
            }
          </div>
          @for (p of problems; track p.place; let i = $index) {
            <button
              type="button"
              class="pin"
              [class.up]="isOpen(i) && !busy()"
              [class.sel]="isOpen(i) && !busy() && selected() === i"
              [class.fixed]="!isOpen(i)"
              [disabled]="busy() || !isOpen(i)"
              [style.--r]="p.row"
              [style.--k]="p.col"
              [attr.aria-label]="p.place"
              [attr.aria-pressed]="selected() === i"
              (click)="selected.set(i)"
            >
              <i class="hit"></i>
              <i class="front"></i>
              <i class="right"></i>
              <i class="top"></i>
            </button>
          }
        </div>
      </div>

      <div class="foot">
        <ul>
          @for (p of problems; track p.place; let i = $index) {
            <li>
              <button
                type="button"
                class="tab"
                [class.fixed]="!isOpen(i)"
                [disabled]="!isOpen(i)"
                [attr.aria-pressed]="isOpen(i) && selected() === i"
                (click)="selected.set(i)"
              >
                Row {{ p.row + 1 }}<span class="state">{{ isOpen(i) ? '' : ' fixed' }}</span>
              </button>
            </li>
          }
        </ul>
        <div class="answer">
          <p aria-live="polite">{{ message() }}</p>
          <button type="button" class="btn small" [attr.aria-disabled]="busy()" (click)="act()">
            {{ done() ? 'Start again' : 'Fix' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
      position: relative;
      width: 100%;
      aspect-ratio: 5 / 4;
      overflow: clip;
    }
    /* The host cannot query itself, so the frame below carries the responsive layout. */
    .frame {
      position: relative;
      min-height: 80cqi;
    }
    p {
      margin: 0;
    }
    i {
      display: block;
    }
    .head {
      position: relative;
      z-index: 2;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      pointer-events: none;
    }
    .head .btn {
      pointer-events: auto;
    }
    .count {
      color: var(--ink);
      line-height: 1;
    }
    .big {
      display: block;
      font-size: 19cqi;
      font-stretch: 125%;
      font-weight: 800;
      letter-spacing: -0.06em;
      line-height: 0.74;
      padding-top: 0.06em;
      font-variant-numeric: tabular-nums;
    }
    .long {
      font-size: 14cqi;
    }
    .unit {
      display: block;
      margin-top: 0.9rem;
      max-width: 8em;
      font-size: max(1rem, 3cqi);
      font-stretch: 78%;
      font-weight: 600;
      line-height: 1.05;
    }

    .scene {
      --u: 5cqi; /* one cell */
      --lift: 2.2cqi; /* how proud a cell stands */
      --tall: 9cqi; /* a failed cell */
      position: absolute;
      inset: 0;
      transform-style: preserve-3d;
      pointer-events: none;
    }
    .slab {
      position: absolute;
      left: 50%;
      top: 43%;
      width: calc(13 * var(--u));
      height: calc(12 * var(--u));
      margin: calc(-6 * var(--u)) 0 0 calc(-6.5 * var(--u));
      transform-style: preserve-3d;
      transform: rotateX(55deg) rotateY(-3deg) rotateZ(42deg);
      transition: transform 0.9s var(--ease);
    }
    .slab.level {
      transform: rotateX(50deg) rotateY(0deg) rotateZ(42deg);
    }
    .cast,
    .base,
    .base-front,
    .base-right {
      --thick: 4cqi;
      position: absolute;
      inset: -1.1cqi;
    }
    .cast {
      background: var(--shadow);
      filter: blur(2.4cqi);
      transform: translate3d(3cqi, 5cqi, -7cqi);
    }
    .base {
      background: var(--lacquer-2);
      transform: translateZ(calc(-1 * var(--lift)));
    }
    /* A sound sheet is stitched shut. */
    .level .base::after {
      content: '';
      position: absolute;
      inset: 0.2cqi;
      border: max(1.5px, 0.35cqi) dashed rgb(255 255 255 / 0.9);
    }
    .base-front {
      top: calc(100% + 1.1cqi);
      right: calc(-1.1cqi - 0.6px);
      bottom: auto;
      height: var(--thick);
      background: linear-gradient(rgb(0 0 0 / 0.22) 0 0) var(--lacquer);
      transform-origin: top;
      transform: translateZ(calc(-1 * var(--lift))) rotateX(-90deg);
    }
    .base-right {
      left: calc(100% + 1.1cqi - 0.6px);
      right: auto;
      width: var(--thick);
      background: linear-gradient(rgb(0 0 0 / 0.45) 0 0) var(--lacquer-2);
      transform-origin: left;
      transform: translateZ(calc(-1 * var(--lift))) rotateY(90deg);
    }

    .cells {
      position: absolute;
      inset: 0;
      display: grid;
      grid-template-columns: repeat(13, 1fr);
    }
    .cells i {
      position: relative;
      margin: 0.4cqi;
      background: var(--lacquer);
      box-shadow: inset 1px 1px 0 rgb(255 255 255 / 0.28);
    }
    /* Side faces: the offset is where the height of the block lands once the slab is tilted. */
    .cells i::before,
    .cells i::after {
      content: '';
      position: absolute;
    }
    .cells i::before {
      left: 100%;
      top: 0;
      width: 1.1cqi;
      height: 100%;
      background: linear-gradient(rgb(0 0 0 / 0.5) 0 0) var(--lacquer-2);
      transform-origin: left;
      transform: skewY(48deg);
    }
    .cells i::after {
      top: 100%;
      left: 0;
      width: 100%;
      height: 1.22cqi;
      background: linear-gradient(rgb(0 0 0 / 0.42) 0 0) var(--lacquer);
      transform-origin: top;
      transform: skewX(42deg);
    }
    .wave i {
      animation: press 0.42s var(--ease) both;
      animation-delay: calc(var(--d) * 34ms);
    }
    @keyframes press {
      35% {
        transform: translate(1.4cqi, 1.55cqi);
      }
    }

    .pin {
      --c: var(--lacquer);
      position: absolute;
      left: calc(var(--k) * var(--u) + 0.4cqi);
      top: calc(var(--r) * var(--u) + 0.4cqi);
      width: calc(var(--u) - 0.8cqi);
      height: calc(var(--u) - 0.8cqi);
      padding: 0;
      border: 0;
      background: none;
      transform-style: preserve-3d;
      transform: scaleZ(0.03);
      transition: transform 0.55s var(--ease);
    }
    .pin.up {
      --c: var(--warn);
      transform: none;
      transition-delay: calc(var(--k) * 30ms);
      cursor: pointer;
      pointer-events: auto;
    }
    .pin.up.sel {
      transform: scaleZ(1.55);
      transition-delay: 0s;
    }
    .pin.fixed {
      --c: var(--ok);
    }
    .pin i {
      position: absolute;
    }
    .hit {
      inset: -1.1rem;
      transform: translateZ(var(--tall));
    }
    .top {
      inset: 0;
      background: var(--c);
      outline: 0.6px solid var(--c);
      transform: translateZ(var(--tall));
    }
    /* Half a pixel over the corner, so no seam shows between the faces. */
    .front {
      left: 0;
      top: 100%;
      width: calc(100% + 0.6px);
      height: var(--tall);
      background: linear-gradient(rgb(0 0 0 / 0.2) 0 0) var(--c);
      transform-origin: top;
      transform: translateZ(var(--tall)) rotateX(-90deg);
    }
    .right {
      left: calc(100% - 0.6px);
      top: 0;
      width: var(--tall);
      height: 100%;
      background: linear-gradient(rgb(0 0 0 / 0.48) 0 0) var(--c);
      transform-origin: left;
      transform: translateZ(var(--tall)) rotateY(90deg);
    }
    .sel .top {
      background: var(--ink);
    }
    /* A cross on the failed cells, so the failure does not rest on colour. */
    .up .top::before,
    .up .top::after {
      content: '';
      position: absolute;
      left: 12%;
      right: 12%;
      top: calc(50% - 0.25cqi);
      height: 0.55cqi;
      background: var(--stage);
      transform: rotate(45deg);
    }
    .up .top::after {
      transform: rotate(-45deg);
    }
    .pin:focus-visible {
      outline: none;
    }
    .pin:focus-visible .top {
      outline: 3px solid var(--ink);
      outline-offset: 2px;
    }

    /* Two classes and a type, so the outline holds in both themes. */
    button.btn.ghost {
      box-shadow: inset 0 0 0 1.5px var(--ink);
    }
    .foot {
      position: absolute;
      z-index: 2;
      inset: auto 0 0.375rem;
      display: grid;
      gap: 0.75rem;
    }
    ul {
      display: flex;
      gap: 0.375rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .tab {
      min-height: 2.75rem;
      min-width: 4.25rem;
      padding: 0 0.875rem;
      border: 0;
      background: var(--warn);
      color: var(--stage);
      font-size: 1rem;
      font-stretch: 78%;
      font-weight: 650;
      cursor: pointer;
    }
    .tab[aria-pressed='true'] {
      background: var(--ink);
      color: var(--stage);
    }
    .tab.fixed {
      background: none;
      color: var(--ink-2);
      box-shadow: inset 0 0 0 1.5px var(--line);
      cursor: default;
    }
    .answer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .answer p {
      color: var(--ink);
      font-size: max(1.0625rem, 3.1cqi);
      font-stretch: 88%;
      font-weight: 600;
      line-height: 1.2;
      text-wrap: balance;
    }
    @container (max-width: 559px) {
      .big {
        font-size: 5rem;
      }
      .unit {
        margin-top: 0.75rem;
      }
      .scene {
        position: relative;
        height: 74cqi;
        margin-top: -13cqi;
      }
      .slab {
        top: 50%;
      }
      .foot {
        position: relative;
        inset: auto;
        padding-bottom: 0.5rem;
      }
      .answer p {
        min-height: 2.4em;
      }
    }
  `,
})
export class ValidateDemo {
  protected readonly problems = PROBLEMS;
  /** Diagonal distance of each cell from the top corner: the order of the wave. */
  protected readonly cells = Array.from(
    { length: COLS * ROWS },
    (_, i) => (i % COLS) + Math.floor(i / COLS),
  );
  protected readonly selected = signal(0);
  protected readonly busy = signal(false);
  private readonly fixed = signal<readonly number[]>([]);
  protected readonly left = computed(() => PROBLEMS.length - this.fixed().length);
  protected readonly done = computed(() => this.left() === 0 && !this.busy());

  protected readonly big = computed(() => (this.busy() || this.done() ? COLS * ROWS : this.left()));
  protected readonly unit = computed(() => {
    if (this.busy()) return 'cells to check';
    if (this.done()) return 'fields valid';
    return `${this.left() === 1 ? 'problem' : 'problems'} in 156 cells`;
  });
  protected readonly message = computed(() => {
    if (this.busy()) return 'Checking every cell.';
    if (this.done()) return '156 fields valid. Posted to the sales register.';
    const p = PROBLEMS[this.selected()];
    return `${p.place}: ${p.reason}`;
  });

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected isOpen(i: number): boolean {
    return !this.fixed().includes(i);
  }

  protected check(): void {
    if (this.busy()) return;
    this.busy.set(true);
    // Without motion there is no wave to wait for, only a short "Checking" state.
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wave = (COLS + ROWS - 2) * STEP_MS + PRESS_MS;
    this.timer = setTimeout(() => this.busy.set(false), still ? 400 : wave);
  }

  protected act(): void {
    if (this.busy()) return;
    if (this.done()) {
      this.fixed.set([]);
      this.selected.set(0);
      this.check();
      return;
    }
    this.fixed.update((f) => [...f, this.selected()]);
    const next = PROBLEMS.findIndex((_, i) => this.isOpen(i));
    if (next >= 0) this.selected.set(next);
  }
}
