import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  signal,
  viewChild,
} from '@angular/core';

const COUNT = 52;

interface Entry {
  applies: '' | 'Yes' | 'No';
  amount: string;
  note: string;
}
const EMPTY: Entry = { applies: '', amount: '', note: '' };

/**
 * Direct Tax Compliance: a wall of numbered blocks, one per clause.
 * The form is deliberately generic; nothing here states what a real clause asks.
 */
@Component({
  selector: 'app-demo-clauses',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame">
      <div class="stand">
        <div
          class="wall"
          #wall
          role="group"
          aria-label="Clauses. Use the arrow keys to move."
          (keydown)="move($event)"
        >
          @for (n of numbers; track n) {
            <button
              type="button"
              [class.filled]="isFilled(n)"
              [attr.aria-pressed]="open() === n"
              [attr.aria-label]="'Clause ' + n + (isFilled(n) ? ', filled in' : '')"
              [tabindex]="cursor() === n ? 0 : -1"
              (focus)="cursor.set(n)"
              (click)="choose(n)"
            >
              <span>{{ n }}</span>
            </button>
          }
        </div>
      </div>

      <div class="card" #card role="group" [attr.aria-label]="'Clause ' + open()">
        <i class="side"></i>
        <i class="under"></i>
        <p class="title" aria-live="polite">
          Clause <span>{{ open() }}</span>
        </p>
        <div class="turn">
          <button type="button" (click)="turn(-1)">Previous</button>
          <button type="button" (click)="turn(1)">Next</button>
        </div>
        <fieldset>
          <legend>Applies this year</legend>
          <div class="choice">
            @for (v of choices; track v) {
              <label>
                <input
                  type="radio"
                  name="clause-applies"
                  [value]="v"
                  [checked]="entry().applies === v"
                  (change)="write({ applies: v })"
                />
                <span>{{ v }}</span>
              </label>
            }
          </div>
        </fieldset>
        <label class="field">
          Amount
          <input
            type="text"
            inputmode="decimal"
            autocomplete="off"
            maxlength="14"
            [value]="entry().amount"
            (input)="write({ amount: $any($event.target).value })"
          />
        </label>
        <label class="field">
          Note
          <input
            type="text"
            autocomplete="off"
            maxlength="80"
            [value]="entry().note"
            (input)="write({ note: $any($event.target).value })"
          />
        </label>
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
    .frame {
      display: grid;
      grid-template-columns: 57cqi 36cqi;
      justify-content: space-between;
      align-items: center;
      min-height: 80cqi;
      padding-right: 3cqi;
    }
    p,
    fieldset {
      margin: 0;
      padding: 0;
      border: 0;
      min-width: 0;
    }
    .wall {
      --gap: max(4px, 1cqi);
      --deep: 4.5cqi;
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: var(--gap);
      transform-style: preserve-3d;
      transform: rotateX(16deg) rotateY(-20deg);
      /* The wall shares a plane with its blocks and would otherwise take their clicks. */
      pointer-events: none;
    }
    .wall button {
      --c: var(--lacquer);
      --s: var(--lacquer-2);
      position: relative;
      aspect-ratio: 1;
      min-height: 44px;
      padding: 0;
      border: 0;
      background: none;
      color: rgb(255 255 255 / 0.97);
      font-size: max(1rem, 2.9cqi);
      font-stretch: 78%;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      cursor: pointer;
      pointer-events: auto;
      transform-style: preserve-3d;
      transition: transform 0.3s var(--ease);
    }
    .wall span {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      background: var(--c);
      box-shadow: inset 1px 1px 0 rgb(255 255 255 / 0.3);
    }
    .wall button::before,
    .wall button::after,
    .side,
    .under {
      content: '';
      position: absolute;
    }
    .wall button::before,
    .side {
      left: 100%;
      top: 0;
      width: var(--deep);
      height: 100%;
      background: var(--s);
      transform-origin: left;
      transform: rotateY(90deg);
    }
    .wall button::after,
    .under {
      left: 0;
      top: 100%;
      width: 100%;
      height: var(--deep);
      background: linear-gradient(rgb(0 0 0 / 0.25) 0 0) var(--s);
      transform-origin: top;
      transform: rotateX(-90deg);
    }
    .wall button[aria-pressed='true']::before {
      background: linear-gradient(rgb(0 0 0 / 0.4) 0 0) var(--s);
    }
    .wall button:hover,
    .wall button:focus-visible {
      transform: translateZ(3cqi);
    }
    .wall button[aria-pressed='true'] {
      --c: var(--ok);
      --s: var(--ok);
      color: var(--on-light);
      transform: translateZ(6cqi);
    }
    .wall button:focus-visible {
      outline: none;
    }
    .wall button:focus-visible span {
      outline: 3px solid var(--ink);
      outline-offset: -3px;
    }
    /* A stitch along the foot of a clause that has something written on it. */
    .filled span::after {
      content: '';
      position: absolute;
      inset: auto 18% 14%;
      border-top: 2px dashed currentColor;
    }

    .card {
      --s: var(--lacquer-2);
      --deep: 9cqi;
      position: relative;
      display: grid;
      gap: 1rem;
      padding: 3.4cqi;
      background: var(--lacquer);
      color: rgb(255 255 255 / 0.97);
      font-size: 1rem;
      font-stretch: 78%;
      line-height: 1.2;
      transform-style: preserve-3d;
      transform: rotateX(9deg) rotateY(-15deg);
    }
    .title {
      font-size: 5cqi;
      font-stretch: 88%;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1;
    }
    .title span {
      display: block;
      font-size: 14cqi;
      font-stretch: 112%;
      font-weight: 800;
      letter-spacing: -0.06em;
      line-height: 0.8;
      font-variant-numeric: tabular-nums;
    }
    legend {
      padding: 0;
    }
    .choice {
      display: grid;
      grid-template-columns: 1fr 1fr;
      margin-top: 0.25rem;
    }
    .choice label {
      position: relative;
      display: block;
    }
    .choice input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }
    .choice span {
      display: grid;
      place-items: center;
      min-height: 2.75rem;
      box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 0.75);
      font-weight: 650;
    }
    .choice input:checked + span {
      background: rgb(255 255 255 / 0.97);
      color: var(--lacquer-2);
    }
    .choice input:checked + span::before {
      content: none;
    }
    .choice input:focus-visible + span {
      outline: 3px solid rgb(255 255 255 / 0.97);
      outline-offset: 3px;
    }
    .field {
      display: grid;
      gap: 0.25rem;
    }
    .field input {
      width: 100%;
      min-width: 0;
      height: 2.75rem;
      padding: 0 0.625rem;
      border: 1.5px solid rgb(255 255 255 / 0.75);
      border-radius: 0;
      background: var(--stage-2);
      color: var(--ink);
      font: inherit;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .turn {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
    }
    .turn button {
      min-height: 2.75rem;
      padding: 0 0.5rem;
      border: 0;
      background: var(--lacquer-2);
      font-weight: 650;
      cursor: pointer;
    }
    .turn button:hover {
      background: rgb(255 255 255 / 0.97);
      color: var(--lacquer-2);
    }
    .field input:focus-visible,
    .turn button:focus-visible {
      outline-color: rgb(255 255 255 / 0.97);
    }
    @container (max-width: 619px) {
      .frame {
        grid-template-columns: 97cqi;
        gap: 2rem;
        padding-block: 1.5rem 0.75rem;
      }
      .wall {
        --deep: 6cqi;
        grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
      }
      .card {
        grid-template-columns: 1fr 1fr;
        align-items: end;
        padding: 1rem;
        transform: rotateX(9deg) rotateY(-9deg);
      }
      .title {
        font-size: 1.25rem;
      }
      .title span {
        font-size: 3.5rem;
      }
      .field:last-of-type {
        grid-column: 1 / -1;
      }
    }
  `,
})
export class ClausesDemo {
  protected readonly numbers = Array.from({ length: COUNT }, (_, i) => i + 1);
  protected readonly choices = ['Yes', 'No'] as const;
  protected readonly open = signal(17);
  /** The one block in the tab order. */
  protected readonly cursor = signal(17);
  /** Kept in memory only, so each clause remembers what was typed on it. */
  private readonly entries = signal<Readonly<Record<number, Entry>>>({
    3: { applies: 'Yes', amount: '', note: '' },
    8: { applies: 'No', amount: '', note: '' },
    17: { applies: 'Yes', amount: '12,500', note: 'Sample entry' },
    21: { applies: 'Yes', amount: '4,000', note: '' },
    40: { applies: 'No', amount: '', note: '' },
  });
  protected readonly entry = computed(() => this.entries()[this.open()] ?? EMPTY);

  private readonly wall = viewChild.required<ElementRef<HTMLElement>>('wall');
  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');

  protected isFilled(n: number): boolean {
    const e = this.entries()[n];
    return !!e && !!(e.applies || e.amount.trim() || e.note.trim());
  }

  protected write(change: Partial<Entry>): void {
    const n = this.open();
    this.entries.update((all) => ({ ...all, [n]: { ...(all[n] ?? EMPTY), ...change } }));
  }

  protected choose(n: number): void {
    if (n === this.open()) return;
    this.open.set(n);
    this.cursor.set(n);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The card is pushed back a little and springs forward with the new clause.
    this.card().nativeElement.animate(
      [{ transform: 'rotateX(16deg) rotateY(-34deg) scale(0.94)' }, {}],
      { duration: 380, easing: 'cubic-bezier(0.2, 0.75, 0.15, 1)' },
    );
  }

  protected turn(by: number): void {
    this.choose(((this.open() - 1 + by + COUNT) % COUNT) + 1);
  }

  protected move(event: KeyboardEvent): void {
    const wall = this.wall().nativeElement;
    const columns = getComputedStyle(wall).gridTemplateColumns.split(' ').length;
    const n = this.cursor();
    const to = {
      ArrowLeft: n - 1,
      ArrowRight: n + 1,
      ArrowUp: n - columns,
      ArrowDown: n + columns,
      Home: 1,
      End: COUNT,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (to < 1 || to > COUNT) return;
    this.cursor.set(to);
    wall.querySelectorAll('button')[to - 1].focus();
  }
}
