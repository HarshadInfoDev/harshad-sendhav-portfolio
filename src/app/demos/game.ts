import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { Direction, hasMoves, moveTiles, spawnTile, Tile, toBoard } from './logic';

const START = [256, 64, 16, 4, 128, 32, 8, 2, 16, 8, 4, 0, 4, 2, 0, 0];
const KEYS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};
const SLIDE_MS = 200;

/** Game Hub: 2048 on a tilted board, where a tile's value is its height. */
@Component({
  selector: 'app-demo-game',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="view"
      role="application"
      tabindex="0"
      aria-label="2048 board. Move the tiles with the arrow keys."
      aria-describedby="game-rows"
      (keydown)="key($event)"
      (pointerdown)="press($event)"
      (pointerup)="release($event)"
      (pointercancel)="from = undefined"
    >
      <p class="sr" id="game-rows">{{ rows() }}</p>
      <div class="board" aria-hidden="true">
        <i class="cast"></i><i class="rim fore"></i><i class="rim side"></i><i class="base"></i>
        @for (cell of cells; track $index) {
          <i class="slot" [style.--x]="cell.x" [style.--y]="cell.y"></i>
        }
        @for (t of view(); track t.id) {
          <div
            class="tile"
            [class.max]="t.max"
            [class.gone]="t.gone"
            [style.--x]="t.x"
            [style.--y]="t.y"
            [style.--n]="t.n"
          >
            <i class="west"></i><i class="south"></i>
            <b class="top" [class.long]="t.value > 99" [class.longer]="t.value > 999">{{
              t.value
            }}</b>
          </div>
        }
      </div>
    </div>

    <div class="score">
      <p class="points">{{ points() }}</p>
      <p class="note">{{ over() ? 'No moves left' : 'points' }}</p>
      <button class="btn small" type="button" (click)="reset()">New game</button>
    </div>
    <p class="sr" aria-live="polite">{{ spoken() }}</p>

    <div class="pad" role="group" aria-label="Move the tiles">
      @for (a of arrows; track a.to) {
        <button
          type="button"
          [class]="a.to"
          [attr.aria-label]="'Move ' + a.to"
          (click)="move(a.to)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="a.d" /></svg>
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      --on: rgb(255 255 255 / 0.96);
      --s: 14.2cqi;
      --tilt: 40deg;
      --spin: -22deg;
      --sel: var(--light);
      --sel-ink: var(--on-light);
      display: grid;
      grid-template: 1fr auto / 1fr auto;
      container-type: inline-size;
      position: relative;
      width: 100%;
      aspect-ratio: 5/4;
      overflow: clip;
      overflow-clip-margin: 1rem;
    }
    :host-context([data-theme='light']) {
      --sel: var(--pool);
      --sel-ink: var(--light);
    }
    .view {
      position: absolute;
      inset: 0 19cqi 0 0;
      display: grid;
      place-items: center;
      perspective: 200cqi;
      touch-action: none;
      user-select: none;
      cursor: grab;
    }
    /* The ring goes round the board itself. */
    .view:focus-visible {
      outline: none;
    }
    .view:focus-visible .base {
      box-shadow: inset 0 0 0 1cqi var(--light);
    }
    .board,
    .tile {
      transform-style: preserve-3d;
    }
    .board {
      position: relative;
      width: calc(var(--s) * 4);
      height: calc(var(--s) * 4);
      transform: translate(0, 2cqi) rotateX(var(--tilt)) rotateZ(var(--spin));
    }
    i,
    .tile,
    .top {
      position: absolute;
    }
    .base,
    .cast {
      inset: -1.6cqi;
    }
    .base {
      background: var(--stage-3);
      box-shadow: inset 0 0 0 0.5cqi var(--line);
    }
    .cast {
      background: var(--shadow);
      filter: blur(2cqi);
      transform: translate3d(5cqi, 5cqi, -5cqi);
    }
    .rim {
      background: var(--lacquer-2);
      transform-origin: 0 0;
    }
    .rim.fore {
      top: calc(100% + 1.6cqi);
      left: -1.6cqi;
      right: -1.6cqi;
      height: 4cqi;
      transform: rotateX(-90deg);
      box-shadow: inset 0 0 0 100cqi rgb(0 0 0 / 0.2);
    }
    .rim.side {
      top: -1.6cqi;
      bottom: -1.6cqi;
      left: -1.6cqi;
      width: 4cqi;
      transform: rotateY(90deg);
      box-shadow: inset 0 0 0 100cqi rgb(0 0 0 / 0.06);
    }
    .slot,
    .tile {
      top: 0.6cqi;
      left: 0.6cqi;
      width: calc(var(--s) - 1.2cqi);
      height: calc(var(--s) - 1.2cqi);
      transform: translate3d(calc(var(--x) * var(--s)), calc(var(--y) * var(--s)), 1px);
    }
    .slot {
      outline: 2px dashed var(--line);
      outline-offset: -1.6cqi;
    }
    .tile {
      --h: calc(var(--n) * 1.8cqi + 0.4cqi);
      --up: calc((var(--n) * 1.8 + 0.4) / 20);
      --face: color-mix(in srgb, var(--lacquer-2), var(--lacquer) calc(var(--n) * 13% + 12%));
      transition: transform 0.18s var(--ease);
      animation: rise 0.22s var(--ease);
    }
    @keyframes rise {
      from {
        transform: translate3d(calc(var(--x) * var(--s)), calc(var(--y) * var(--s)), -4cqi);
      }
    }
    .gone {
      transform: translate3d(calc(var(--x) * var(--s)), calc(var(--y) * var(--s)), -1cqi);
    }
    .tile > * {
      transition: transform 0.22s var(--ease);
    }
    .top {
      inset: 0;
      display: grid;
      place-items: center;
      padding-top: 0.12em;
      background: var(--face);
      box-shadow: inset 0 0 0 10cqi rgb(255 255 255 / 0.1);
      color: var(--on);
      font-size: 6.6cqi;
      font-stretch: 104%;
      font-weight: 800;
      letter-spacing: -0.04em;
      line-height: 1;
      transform: translateZ(var(--h));
    }
    .long {
      font-size: 5.4cqi;
      font-stretch: 88%;
    }
    .longer {
      font-size: 4.8cqi;
      font-stretch: 75%;
    }
    .south {
      top: 100%;
      left: 0;
      width: 100%;
      height: 20cqi;
      background: var(--lacquer-2);
      box-shadow: inset 0 0 0 20cqi rgb(0 0 0 / 0.22);
      transform-origin: 0 0;
      transform: rotateX(90deg) scaleY(var(--up));
    }
    .west {
      top: 0;
      left: 0;
      width: 20cqi;
      height: 100%;
      background: var(--face);
      box-shadow: inset 0 0 0 20cqi rgb(0 0 0 / 0.16);
      transform-origin: 0 0;
      transform: rotateY(-90deg) scaleX(var(--up));
    }
    .max > * {
      background: var(--sel);
    }
    .max .top {
      box-shadow: none;
      color: var(--sel-ink);
    }
    .max .south {
      box-shadow: inset 0 0 0 20cqi rgb(0 0 0 / 0.42);
    }
    .max .west {
      box-shadow: inset 0 0 0 20cqi rgb(0 0 0 / 0.22);
    }

    .score {
      grid-area: 1 / 2;
      position: relative;
      justify-self: end;
      text-align: right;
    }
    .points {
      color: var(--ink);
      font-size: clamp(2rem, 8.4cqi, 4.25rem);
      font-stretch: 100%;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.04em;
      line-height: 0.95;
    }
    .note {
      margin-bottom: 0.75rem;
      color: var(--ink-2);
      font-size: clamp(1rem, 2.8cqi, 1.25rem);
      font-stretch: 82%;
      line-height: 1.2;
    }
    .pad {
      grid-area: 2 / 2;
      position: relative;
      justify-self: end;
      display: grid;
      grid-template-columns: repeat(3, clamp(2.75rem, 7.4cqi, 4rem));
      gap: 0.375rem;
      padding-bottom: 0.375rem;
    }
    .pad button {
      display: grid;
      place-items: center;
      height: clamp(2.75rem, 7.4cqi, 4rem);
      padding: 0;
      border: 0;
      background: var(--lacquer);
      color: var(--on);
      box-shadow: 0 0.25rem 0 var(--lacquer-2);
      cursor: pointer;
      touch-action: manipulation;
    }
    .pad button:active {
      transform: translateY(0.1875rem);
    }
    .up {
      grid-area: 1 / 2;
    }
    .left {
      grid-area: 2 / 1;
    }
    .down {
      grid-area: 2 / 2;
    }
    .right {
      grid-area: 2 / 3;
    }
    svg {
      width: 1.5rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2.5;
    }
    @container (max-width: 28.75rem) {
      .view {
        --s: 17.6cqi;
        position: relative;
        inset: auto;
        grid-area: 1 / 1 / 2 / 3;
        height: 88cqi;
      }
      .score {
        grid-area: 2 / 1;
        justify-self: start;
        text-align: left;
      }
      .top {
        font-size: 8.4cqi;
      }
      .long {
        font-size: 7cqi;
      }
      .longer {
        font-size: 6cqi;
      }
      .note {
        display: inline-block;
      }
      .score .btn {
        display: flex;
      }
    }
  `,
})
export class GameDemo {
  protected readonly cells = START.map((_, i) => ({ x: i % 4, y: i >> 2 }));
  protected readonly arrows: { to: Direction; d: string }[] = [
    { to: 'up', d: 'M5 15l7-7 7 7' },
    { to: 'left', d: 'M15 5l-7 7 7 7' },
    { to: 'down', d: 'M5 9l7 7 7-7' },
    { to: 'right', d: 'M9 5l7 7-7 7' },
  ];

  private readonly tiles = signal<Tile[]>(
    START.flatMap((value, cell) => (value ? [{ id: cell, value, cell }] : [])),
  );
  private readonly score = signal(3052);
  private readonly board = computed(() => toBoard(this.tiles()));
  protected readonly over = computed(() => !hasMoves(this.board()));
  protected readonly points = computed(() => this.score().toLocaleString('en-IN'));
  protected readonly spoken = signal('');
  protected readonly rows = computed(() =>
    [0, 4, 8, 12]
      .map(
        (i) =>
          `Row ${i / 4 + 1}: ${this.board()
            .slice(i, i + 4)
            .map((v) => v || 'empty')
            .join(', ')}.`,
      )
      .join(' '),
  );
  protected readonly view = computed(() => {
    const top = Math.max(...this.board());
    // Sorted by id, so moving a tile never moves its element in the page and its slide is not cut short.
    return [...this.tiles()]
      .sort((a, b) => a.id - b.id)
      .map((t) => ({
        ...t,
        x: t.cell % 4,
        y: t.cell >> 2,
        n: Math.log2(t.value),
        max: !t.gone && t.value === top && top > 4,
      }));
  });

  protected from: { x: number; y: number } | undefined;
  private nextId = START.length;
  private sweep: ReturnType<typeof setTimeout> | undefined;
  private speak: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.sweep);
      clearTimeout(this.speak);
    });
  }

  protected key(event: KeyboardEvent): void {
    const direction = KEYS[event.key];
    if (!direction || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    this.move(direction);
  }

  protected press(event: PointerEvent): void {
    if (!event.isPrimary) return;
    this.from = { x: event.clientX, y: event.clientY };
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
  }

  protected release(event: PointerEvent): void {
    if (!this.from || !event.isPrimary) return;
    const dx = event.clientX - this.from.x;
    const dy = event.clientY - this.from.y;
    this.from = undefined;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) this.move(dx > 0 ? 'right' : 'left');
    else this.move(dy > 0 ? 'down' : 'up');
  }

  protected move(direction: Direction): void {
    const result = moveTiles(this.tiles(), direction);
    if (!result.moved) return;
    this.tiles.set(spawnTile(result.tiles, this.nextId++, Math.random));
    this.score.update((score) => score + result.score);
    clearTimeout(this.sweep);
    this.sweep = setTimeout(() => this.tiles.update((all) => all.filter((t) => !t.gone)), SLIDE_MS);
    this.announce(() =>
      this.over() ? `No moves left. Final score ${this.points()}` : `Score ${this.points()}`,
    );
  }

  protected reset(): void {
    clearTimeout(this.sweep);
    const one = spawnTile([], this.nextId++, Math.random);
    this.tiles.set(spawnTile(one, this.nextId++, Math.random));
    this.score.set(0);
    this.announce(() => 'New game');
  }

  /** Waits for a pause in play, so quick moves are not read out one by one. */
  private announce(text: () => string): void {
    clearTimeout(this.speak);
    this.speak = setTimeout(() => this.spoken.set(text()), 700);
  }
}
