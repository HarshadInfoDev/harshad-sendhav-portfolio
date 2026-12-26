import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  signal,
  viewChild,
} from '@angular/core';
import { duration } from './logic';

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
const TOTAL = HOURS.length * 4;

/** Height in the ledger, and a stitch pattern so an activity never depends on colour. */
const ACTIVITIES = [
  { name: 'Stand-up', height: 0.24, stitch: 'M4 12h16' },
  { name: 'Code review', height: 0.55, stitch: 'M4 8h16M4 16h16' },
  { name: 'API work', height: 1, stitch: 'M5 5l14 14M19 5L5 19' },
];

const START = [0, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 0, 1, 1, 1, 2, 2];

const clock = (quarter: number) =>
  `${9 + Math.floor(quarter / 4)}:${String((quarter % 4) * 15).padStart(2, '0')}`;

/** Log15: a working day as 36 quarter-hour blocks, logged one at a time. */
@Component({
  selector: 'app-demo-quarters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="view" role="img" [attr.aria-label]="summary()">
      <div class="plate">
        <i class="cast"></i><i class="rim fore"></i><i class="rim side"></i><i class="base"></i>
        @for (q of quarters(); track q.index) {
          <div
            class="cell"
            [class.on]="q.activity"
            [class.now]="q.index === now()"
            [style.--c]="q.col"
            [style.--r]="q.row"
            [style.--h]="q.activity?.height ?? (q.index === now() ? 0.12 : 0)"
          >
            <i class="west"></i><i class="south"></i>
            <div class="top">
              @if (q.activity; as a) {
                <svg viewBox="0 0 24 24"><path [attr.d]="a.stitch" /></svg>
              }
            </div>
          </div>
        }
        @for (hour of hours; track hour; let i = $index) {
          <span class="hour" [style.--c]="i" [class.this]="hour === thisHour()">{{ hour }}</span>
        }
      </div>
    </div>

    <div class="ask" aria-live="polite">
      @if (full()) {
        <p class="time">Day logged</p>
      } @else {
        <p class="time"><span class="sr">Now logging </span>{{ from() }} to {{ to() }}</p>
      }
      <p class="total">{{ total() }} logged</p>
    </div>

    <div class="actions">
      @if (!full()) {
        @for (a of activities; track a.name; let i = $index) {
          <button class="log" type="button" [style.--h]="a.height" (click)="log(i)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="a.stitch" /></svg>
            {{ a.name }}
          </button>
        }
      }
      <button
        #repeat
        class="btn small"
        [class.wide]="full()"
        type="button"
        (click)="full() ? reset() : log(last())"
      >
        {{ full() ? 'Start the day again' : 'Same as last' }}
      </button>
    </div>
  `,
  styles: `
    :host {
      --on: rgb(255 255 255 / 0.96);
      --s: 9.3cqi;
      --max: 10.5cqi;
      --tilt: 46deg;
      --spin: -20deg;
      --sel: var(--light);
      --sel-ink: var(--on-light);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0.5rem;
      container-type: inline-size;
      position: relative;
      width: 100%;
      aspect-ratio: 5/4;
      overflow: clip;
      overflow-clip-margin: 1rem;
      font-variant-numeric: tabular-nums;
    }
    :host-context([data-theme='light']) {
      --sel: var(--pool);
      --sel-ink: var(--light);
    }
    .view {
      flex: 1;
      display: grid;
      place-items: center;
      min-height: 60cqi;
      perspective: 210cqi;
    }
    .plate,
    .cell {
      transform-style: preserve-3d;
    }
    .plate {
      position: relative;
      width: calc(var(--s) * 9);
      height: calc(var(--s) * 4);
      transform: translate(0.5cqi, -0.5cqi) rotateX(var(--tilt)) rotateZ(var(--spin));
    }
    i,
    .top {
      position: absolute;
    }
    .base,
    .cast {
      inset: -1.4cqi;
    }
    .base {
      background: var(--stage-3);
      outline: 2px dashed var(--line);
      outline-offset: -1.1cqi;
    }
    .cast {
      background: var(--shadow);
      filter: blur(1.6cqi);
      transform: translate3d(3cqi, 4cqi, -4cqi);
    }
    .rim {
      background: var(--lacquer-2);
      transform-origin: 0 0;
    }
    .rim.fore {
      top: calc(100% + 1.4cqi);
      left: -1.4cqi;
      right: -1.4cqi;
      height: 3cqi;
      transform: rotateX(-90deg);
      box-shadow: inset 0 0 0 100cqi rgb(0 0 0 / 0.16);
    }
    .rim.side {
      top: -1.4cqi;
      bottom: -1.4cqi;
      left: -1.4cqi;
      width: 3cqi;
      transform: rotateY(90deg);
    }
    .cell {
      position: absolute;
      left: calc(var(--c) * var(--s) + 0.45cqi);
      top: calc(var(--r) * var(--s) + 0.45cqi);
      width: calc(var(--s) - 0.9cqi);
      height: calc(var(--s) - 0.9cqi);
      transform: translateZ(1px);
    }
    .cell > * {
      transition: transform 0.45s var(--ease);
    }
    .top {
      inset: 0;
      display: grid;
      place-items: center;
      background: var(--stage-2);
      transform: translateZ(calc(var(--h) * var(--max)));
    }
    .on .top {
      background: var(--lacquer);
      box-shadow: inset 0 0 0 10cqi rgb(255 255 255 / 0.1);
    }
    .now .top {
      background: var(--sel);
      outline: 2px dashed var(--sel-ink);
      outline-offset: -1.1cqi;
    }
    .south {
      top: 100%;
      left: 0;
      width: 100%;
      height: var(--max);
      background: var(--lacquer-2);
      transform-origin: 0 0;
      transform: rotateX(90deg) scaleY(var(--h));
    }
    .west {
      top: 0;
      left: 0;
      width: var(--max);
      height: 100%;
      background: var(--lacquer);
      box-shadow: inset 0 0 0 10cqi rgb(0 0 0 / 0.12);
      transform-origin: 0 0;
      transform: rotateY(-90deg) scaleX(var(--h));
    }
    .now .south,
    .now .west {
      background: var(--sel);
      box-shadow: inset 0 0 0 10cqi rgb(0 0 0 / 0.35);
    }
    svg {
      width: 100%;
      height: 100%;
      fill: none;
      stroke: var(--on);
      stroke-width: 2.4;
      stroke-dasharray: 4 2;
    }
    .top svg {
      width: 78%;
      height: 78%;
    }
    /* Hours stand upright on the front edge, so they read as plain text. */
    .hour {
      position: absolute;
      top: calc(100% + 1.4cqi);
      left: calc(var(--c) * var(--s));
      width: var(--s);
      transform-origin: 50% 0;
      transform: translateZ(-1.8cqi) rotateZ(calc(var(--spin) * -1)) rotateX(calc(var(--tilt) * -1))
        translateY(1cqi);
      color: var(--ink-2);
      font-size: clamp(0.875rem, 2.9cqi, 1.375rem);
      font-stretch: 78%;
      line-height: 1;
      text-align: center;
    }
    .this {
      color: var(--ink);
      font-weight: 800;
    }

    .ask {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      column-gap: 1rem;
    }
    .time {
      color: var(--ink);
      font-size: clamp(1.625rem, 6.4cqi, 3.25rem);
      font-stretch: 112%;
      font-weight: 800;
      letter-spacing: -0.035em;
      line-height: 1;
    }
    .total {
      font-size: clamp(1rem, 3cqi, 1.375rem);
      font-stretch: 82%;
      line-height: 1.2;
    }
    .actions {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      align-items: end;
      gap: 0.75rem;
      min-height: 4rem;
      padding-bottom: 0.875rem;
    }
    .actions .btn {
      padding-inline: 0.25rem;
      box-shadow: none;
    }
    .actions .wide {
      grid-column: 1 / -1;
    }
    .log {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.375rem;
      min-height: 2.75rem;
      padding: 0.125rem 0.375rem 0;
      border: 0;
      background: var(--lacquer);
      color: var(--on);
      box-shadow: 0 calc(var(--h) * 0.875rem) 0 var(--lacquer-2);
      font-size: 1rem;
      font-stretch: 88%;
      font-weight: 650;
      white-space: nowrap;
      cursor: pointer;
      transform: translateY(calc(var(--h) * -0.875rem + 0.875rem));
      transition: transform 0.12s var(--ease);
    }
    .log:active {
      transform: translateY(0.875rem);
    }
    .actions .btn {
      transform: translateY(0.875rem);
    }
    .log svg {
      flex: none;
      width: 1.75rem;
      height: 1.75rem;
      stroke-width: 2.8;
    }
    @container (max-width: 34rem) {
      .actions {
        grid-template-columns: 1fr 1fr;
        gap: 1.5rem 0.75rem;
      }
    }
  `,
})
export class QuartersDemo {
  protected readonly hours = HOURS;
  protected readonly activities = ACTIVITIES;
  private readonly entries = signal<number[]>(START);
  private readonly repeat = viewChild.required<ElementRef<HTMLButtonElement>>('repeat');

  protected readonly now = computed(() => this.entries().length);
  protected readonly full = computed(() => this.now() === TOTAL);
  protected readonly last = computed(() => this.entries().at(-1) ?? 0);
  protected readonly from = computed(() => clock(this.now()));
  protected readonly to = computed(() => clock(this.now() + 1));
  protected readonly thisHour = computed(() => 9 + Math.floor(this.now() / 4));
  protected readonly total = computed(() => duration(this.now() * 15));
  protected readonly quarters = computed(() =>
    Array.from({ length: TOTAL }, (_, index) => ({
      index,
      col: Math.floor(index / 4),
      row: index % 4,
      activity: ACTIVITIES[this.entries()[index]],
    })),
  );
  protected readonly summary = computed(() => {
    const parts = ACTIVITIES.map((a, i) => ({
      name: a.name,
      minutes: this.entries().filter((e) => e === i).length * 15,
    }));
    return `Working day from 9 to 18. ${parts.map((p) => `${p.name}: ${duration(p.minutes)}`).join('. ')}.`;
  });

  protected log(activity: number): void {
    this.entries.update((entries) => [...entries, activity]);
    // The activity buttons are about to go, so keyboard focus moves to the one that stays.
    if (this.full()) this.repeat().nativeElement.focus();
  }

  /** A new day opens with the stand-up, so there is always a last entry to repeat. */
  protected reset(): void {
    this.entries.set([0]);
  }
}
