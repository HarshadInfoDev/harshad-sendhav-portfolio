import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { balances, settle } from './logic';

const FRIENDS = ['Asha', 'Dev', 'Meera', 'Kabir'];
const STEP = 100;
const MOST = 9900;

const rupees = (amount: number) =>
  '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });

/** SplitSmart: who paid what for a shared trip, and the few transfers that settle it. */
@Component({
  selector: 'app-demo-settle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="view">
      <ul class="rig" [style.--ground]="ground()">
        @for (f of friends(); track f.name) {
          <li [style.--v]="f.v" [class.down]="f.balance < 0">
            <div class="block" aria-hidden="true">
              <i class="shade"></i><i class="cap"></i><i class="side"></i><i class="front"></i>
            </div>
            <p class="tag">
              <span class="sr">{{ f.name }} </span>
              @if (f.balance) {
                <span class="word">{{ f.balance > 0 ? 'gets' : 'owes' }}</span>
                <b>{{ f.amount }}</b>
              } @else {
                <span class="word">is settled</span>
              }
            </p>
          </li>
        }
      </ul>
      <i class="ground" aria-hidden="true" [style.--ground]="ground()"></i>
    </div>

    <div class="paid">
      @for (f of friends(); track f.name) {
        <div role="group" [attr.aria-label]="'What ' + f.name + ' paid'">
          <p>
            <b>{{ f.name }}</b><span> paid {{ f.paid }}</span>
          </p>
          <button
            type="button"
            [attr.aria-label]="f.name + ' paid 100 less'"
            [attr.aria-disabled]="f.none"
            (click)="step(f.name, -1)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
          </button>
          <button
            type="button"
            [attr.aria-label]="f.name + ' paid 100 more'"
            (click)="step(f.name, 1)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
          </button>
        </div>
      }
    </div>

    <ul class="transfers" aria-live="polite">
      @for (t of transfers(); track $index) {
        <li>
          {{ t.from }} pays {{ t.to }} <b>{{ t.amount }}</b>
        </li>
      } @empty {
        <li>Everyone is even. Nobody pays.</li>
      }
    </ul>
  `,
  styles: `
    :host {
      --span: 30cqi;
      --w: 14.5cqi;
      --d: 12cqi;
      --turn: -34deg;
      --label: 10cqi;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0.75rem;
      container-type: inline-size;
      position: relative;
      width: 100%;
      aspect-ratio: 5/4;
      overflow: clip;
      overflow-clip-margin: 1rem;
      font-variant-numeric: tabular-nums;
    }
    .view {
      position: relative;
      height: calc(var(--span) + var(--label) * 2 + 3cqi);
      perspective: 380cqi;
      perspective-origin: 50% -70%;
    }
    /* Everything hangs from the ground line; the whole rig shifts so both sides always fit. */
    .rig {
      position: relative;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      transform-style: preserve-3d;
      transform: translateY(calc(var(--label) + var(--ground) * var(--span)));
      transition: transform 0.5s var(--ease);
    }
    .rig li {
      position: relative;
      transform-style: preserve-3d;
    }
    .ground {
      position: absolute;
      inset: 0 0 auto;
      border-top: clamp(3px, 0.7cqi, 6px) dashed var(--ink);
      transform: translateY(calc(var(--label) + var(--ground) * var(--span)))
        translateZ(calc(var(--d) * 0.8));
      transition: transform 0.5s var(--ease);
    }
    .block {
      position: absolute;
      left: calc(50% - var(--w) / 2);
      width: var(--w);
      transform-style: preserve-3d;
      transform: rotateY(var(--turn));
    }
    .block i {
      position: absolute;
      transition: transform 0.5s var(--ease);
    }
    .front,
    .side {
      bottom: 0;
      height: var(--span);
      transform-origin: 50% 100%;
    }
    .front {
      left: 0;
      width: 100%;
      background: var(--lacquer);
      transform: translateZ(calc(var(--d) / 2)) scaleY(var(--v));
    }
    .side {
      left: calc(100% - var(--d) / 2);
      width: var(--d);
      background: var(--lacquer-2);
      transform: rotateY(90deg) scaleY(var(--v));
    }
    .cap {
      left: 0;
      top: calc(var(--d) / -2);
      width: 100%;
      height: var(--d);
      background: var(--lacquer);
      box-shadow: inset 0 0 0 20cqi rgb(255 255 255 / 0.24);
      transform: translateY(calc(max(var(--v), 0) * var(--span) * -1)) rotateX(90deg);
    }
    .shade {
      left: 70%;
      top: calc(var(--d) / -2);
      width: 90%;
      height: var(--d);
      background: var(--shadow);
      filter: blur(0.7cqi);
      transform: rotateY(18deg) rotateX(90deg);
    }
    .down .front {
      box-shadow: inset 0 0 0 100cqi rgb(0 0 0 / 0.2);
    }
    .down .side {
      box-shadow: inset 0 0 0 100cqi rgb(0 0 0 / 0.14);
    }
    .tag {
      position: absolute;
      bottom: 0;
      left: 50%;
      width: 25cqi;
      margin-left: -12.5cqi;
      padding-bottom: calc(1.6cqi + 0.5rem);
      text-align: center;
      line-height: 1;
      transform: translateY(calc(var(--v) * var(--span) * -1)) translateZ(calc(var(--d) * 0.9));
      transition: transform 0.5s var(--ease);
    }
    .down .tag {
      top: 0;
      bottom: auto;
      padding: 1.6cqi 0 0;
    }
    .tag b {
      display: block;
      color: var(--ink);
      font-size: clamp(1.25rem, 6cqi, 3.25rem);
      font-stretch: 92%;
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 0.95;
    }
    .word {
      color: var(--ink);
      font-size: clamp(0.875rem, 2.5cqi, 1.25rem);
      font-stretch: 82%;
    }

    .paid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
    }
    .paid > div {
      display: grid;
      grid-template-columns: repeat(2, auto);
      justify-content: center;
      gap: 0.375rem 0.25rem;
    }
    .paid p {
      grid-column: 1 / -1;
      justify-self: center;
      white-space: nowrap;
      font-size: clamp(0.875rem, 2.7cqi, 1.375rem);
      font-stretch: 78%;
      line-height: 1.15;
      text-align: center;
    }
    .paid b {
      color: var(--ink);
      font-weight: 700;
    }
    button {
      display: grid;
      place-items: center;
      width: clamp(2.75rem, 7.4cqi, 4rem);
      height: clamp(2.75rem, 7.4cqi, 4rem);
      padding: 0;
      border: 0;
      background: var(--lacquer);
      color: rgb(255 255 255 / 0.96);
      box-shadow: 0 0.25rem 0 var(--lacquer-2);
      cursor: pointer;
      transition: transform 0.12s var(--ease);
    }
    button:active {
      transform: translateY(0.1875rem);
    }
    button[aria-disabled='true'] {
      background: var(--stage-3);
      color: var(--ink-2);
      box-shadow: none;
      cursor: default;
    }
    svg {
      width: 1.25rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2.5;
    }

    .transfers {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      min-height: 4rem;
      padding-top: 0.75rem;
      border-top: 2px dashed var(--line);
    }
    .transfers li {
      padding-inline: 1cqi;
      color: var(--ink-2);
      font-size: clamp(1rem, 3cqi, 1.375rem);
      font-stretch: 82%;
      line-height: 1.2;
      text-align: center;
    }
    .transfers li:only-child {
      grid-column: 1 / -1;
    }
    .transfers b {
      display: block;
      color: var(--ink);
      font-size: 1.35em;
      font-stretch: 100%;
      font-weight: 700;
    }
    @container (max-width: 28.75rem) {
      .view {
        --span: 40cqi;
        --label: 15cqi;
        --w: 14.5cqi;
      }
      .paid > div {
        grid-template-columns: 1fr;
        justify-items: center;
      }
      .paid p b,
      .paid p span {
        display: block;
      }
      .transfers {
        grid-template-columns: 1fr;
        align-content: start;
        gap: 0.25rem;
        min-height: 7rem;
      }
      .transfers li {
        font-size: 1.125rem;
      }
      .transfers b {
        display: inline;
        font-size: 1em;
      }
    }
  `,
})
export class SettleDemo {
  private readonly paid = signal<Record<string, number>>({
    Asha: 2400,
    Dev: 600,
    Meera: 1500,
    Kabir: 300,
  });
  private readonly balance = computed(() => balances(this.paid()));

  /** The distance between the largest credit and the largest debt fills the view, down to a sensible scale. */
  private readonly scale = computed(() => {
    const all = Object.values(this.balance());
    const up = Math.max(...all, 0);
    const down = Math.max(...all.map((b) => -b), 0);
    return { up, full: Math.max(up + down, 800) };
  });
  protected readonly ground = computed(() => {
    const { up, full } = this.scale();
    return up ? up / full : 0.5;
  });
  protected readonly friends = computed(() =>
    FRIENDS.map((name) => {
      const balance = this.balance()[name];
      return {
        name,
        balance,
        v: balance / this.scale().full || 0.01,
        amount: rupees(Math.abs(balance)),
        paid: rupees(this.paid()[name]),
        none: this.paid()[name] === 0,
      };
    }),
  );
  protected readonly transfers = computed(() =>
    settle(this.balance()).map((t) => ({ ...t, amount: rupees(t.amount) })),
  );

  protected step(name: string, by: 1 | -1): void {
    this.paid.update((paid) => ({
      ...paid,
      [name]: Math.min(MOST, Math.max(0, paid[name] + by * STEP)),
    }));
  }
}
