import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

const MAX = 12_000;
const CREDIT = 900;
const TALLEST = MAX + CREDIT;
const INVOICES = [
  { number: 1041, owed: 3200 },
  { number: 1042, owed: 2600 },
  { number: 1043, owed: 4100 },
  { number: 1044, owed: 2100 },
];
const OWED = INVOICES.map((i) => i.owed);
const WORDS = ['no', 'one', 'two', 'three', 'four'];

/** Settles invoices in the order given: each in full before the next one gets anything. */
export function allocatePayment(amount: number, invoices: readonly number[]): number[] {
  let rest = Math.max(0, amount);
  return invoices.map((owed) => {
    const paid = Math.min(rest, owed);
    rest -= paid;
    return paid;
  });
}

const show = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/**
 * Global Accounts Receivable: one payment settling four invoices, oldest first.
 * The payment block is twice as wide as an invoice and drawn at half the height scale,
 * so a unit of money has the same volume wherever it lands.
 */
@Component({
  selector: 'app-demo-allocate',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame">
      <p class="result" aria-live="polite">{{ result() }}</p>
      <div class="floor">
        <div class="col pay">
          <div class="box" aria-hidden="true">
            <i class="cast"></i>
            <div class="fill" [class.none]="!amount()" [style.--f]="amount() / tallest">
              <i class="front"></i><i class="right"></i><i class="top"></i>
            </div>
            <div
              class="fill credit"
              [class.none]="!credit()"
              [style.--b]="amount() / tallest"
              [style.--f]="note / tallest"
            >
              <i class="front"></i><i class="right"></i><i class="top"></i>
            </div>
            @for (c of cuts(); track $index) {
              <i class="cut" [class.off]="!c.shown" [style.--b]="c.at / tallest"></i>
            }
          </div>
          <p class="sum" [style.--b]="total() / tallest">{{ show(total()) }}</p>
          <p class="name">Payment</p>
          <p class="state">{{ credit() ? 'with credit note' : 'received' }}</p>
        </div>

        @for (r of rows(); track r.number) {
          <div class="col" [style.--full]="(2 * r.owed) / tallest">
            <div class="box" aria-hidden="true">
              <i class="cast"></i>
              <div class="fill" [class.none]="!r.cash" [style.--f]="r.cash / r.owed">
                <i class="front"></i><i class="right"></i><i class="top"></i>
              </div>
              <div
                class="fill credit"
                [class.none]="!r.credit"
                [style.--b]="r.cash / r.owed"
                [style.--f]="r.credit / r.owed"
              >
                <i class="front"></i><i class="right"></i><i class="top"></i>
              </div>
              <div class="owed"><i class="front"></i><i class="right"></i><i class="top"></i></div>
            </div>
            <p class="sum" style="--b: 1">{{ show(r.owed) }}</p>
            <p class="name"><span class="long">Invoice </span>{{ r.number }}</p>
            <p class="state">{{ r.state }}</p>
          </div>
        }
      </div>

      <div class="controls">
        <label>
          <span>Payment amount</span>
          <input
            type="range"
            min="0"
            [max]="max"
            step="100"
            [value]="amount()"
            [style.--p]="amount() / max"
            [attr.aria-valuetext]="show(amount())"
            (input)="amount.set(+$any($event.target).value)"
          />
        </label>
        <button
          type="button"
          class="btn ghost small"
          [attr.aria-pressed]="credit() > 0"
          (click)="credit.set(credit() ? 0 : note)"
        >
          Use credit note {{ note }}
        </button>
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
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0.75rem;
      min-height: 80cqi;
    }
    p {
      margin: 0;
    }
    i {
      display: block;
      position: absolute;
    }
    .floor {
      --w: 11.5cqi;
      --tall: 48cqi;
      --deep: 6cqi;
      display: flex;
      justify-content: space-between;
      padding-right: 5cqi;
    }
    .col {
      --h: calc(var(--tall) * var(--full, 1));
      position: relative;
      width: var(--w);
      padding-top: calc(var(--tall) + 13.5cqi);
      line-height: 1.15;
      white-space: nowrap;
    }
    .pay {
      width: calc(2 * var(--w));
    }
    .box {
      position: absolute;
      left: 0;
      top: calc(var(--tall) + 11cqi - var(--h));
      width: 100%;
      height: var(--h);
      transform-style: preserve-3d;
      transform-origin: bottom;
      transform: rotateX(-17deg) rotateY(-27deg);
    }
    .cast {
      left: 4%;
      bottom: 0;
      width: 128%;
      height: calc(var(--deep) * 1.3);
      background: var(--shadow);
      filter: blur(0.8cqi);
      transform-origin: bottom;
      transform: rotateX(90deg);
    }
    /* The money is the solid block. What is owed is the stitched outline around it. */
    .fill,
    .owed {
      --c: var(--lacquer);
      --s: var(--lacquer-2);
      --d: calc(var(--deep) - 1.2cqi);
      position: absolute;
      inset: 0 0.6cqi;
      transform-style: preserve-3d;
      transform-origin: bottom;
      transform: translate3d(0, calc(var(--h) * var(--b, 0) * -1), -0.6cqi) scaleY(var(--f));
      transition: transform 0.45s var(--ease);
    }
    .credit {
      --c: var(--ok);
      --s: var(--ok);
    }
    .none {
      visibility: hidden;
    }
    .front {
      inset: 0;
      background: var(--c);
    }
    .right {
      left: 100%;
      top: 0;
      width: var(--d);
      height: 100%;
      background: var(--s);
      transform-origin: left;
      transform: rotateY(90deg);
    }
    .credit .right {
      background: linear-gradient(rgb(0 0 0 / 0.35) 0 0) var(--s);
    }
    .top {
      left: 0;
      bottom: 100%;
      width: 100%;
      height: var(--d);
      background: linear-gradient(rgb(255 255 255 / 0.2) 0 0) var(--c);
      transform-origin: bottom;
      transform: rotateX(90deg);
    }
    .owed {
      --d: var(--deep);
      inset: 0;
      transform: none;
    }
    .owed i {
      background: none;
      border: max(2px, 0.4cqi) dashed var(--ink);
    }
    .owed .right {
      border-left: 0;
    }
    .owed .top {
      border-bottom: 0;
    }
    /* Where the payment is cut for each invoice. */
    .cut {
      left: 0.6cqi;
      right: 0.6cqi;
      bottom: 0;
      border-top: max(2px, 0.4cqi) dashed rgb(255 255 255 / 0.85);
      transform: translateY(calc(var(--h) * var(--b) * -1));
      transition: transform 0.45s var(--ease);
    }
    .off {
      opacity: 0;
    }

    .sum {
      position: absolute;
      left: 0;
      bottom: calc(100% - var(--tall) - 11cqi);
      padding: 0 0 3cqi 1cqi;
      color: var(--ink);
      font-size: max(0.9375rem, 3.4cqi);
      font-stretch: 78%;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      transform: translateY(calc(var(--h) * var(--b) * -1));
      transition: transform 0.45s var(--ease);
    }
    .pay .sum {
      font-size: 8.4cqi;
      font-stretch: 100%;
      font-weight: 800;
      letter-spacing: -0.05em;
    }
    .name {
      font-size: max(0.9375rem, 2.5cqi);
      font-stretch: 78%;
    }
    .state {
      color: var(--ink);
      font-size: max(0.9375rem, 2.7cqi);
      font-stretch: 78%;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .result {
      position: absolute;
      left: 30.5cqi;
      right: 0;
      top: 0.5cqi;
      color: var(--ink);
      font-size: max(1.0625rem, 4.5cqi);
      font-stretch: 88%;
      font-weight: 650;
      letter-spacing: -0.015em;
      line-height: 1.12;
      text-wrap: balance;
    }
    .controls {
      display: flex;
      align-items: end;
      gap: 1.5rem;
      padding-bottom: 0.25rem;
    }
    label {
      flex: 1;
      display: block;
      font-size: 1rem;
      font-stretch: 78%;
      line-height: 1.2;
    }
    input {
      --thumb: 1.75rem;
      display: block;
      width: 100%;
      height: 2.75rem;
      margin: 0;
      background: none;
      cursor: pointer;
      -webkit-appearance: none;
      appearance: none;
    }
    input::-webkit-slider-runnable-track {
      height: 0.625rem;
      background: linear-gradient(var(--ok) 0 0) 0 / calc(var(--p) * 100%) 100% no-repeat
        var(--line);
    }
    input::-moz-range-track {
      height: 0.625rem;
      background: var(--line);
    }
    input::-moz-range-progress {
      height: 0.625rem;
      background: var(--ok);
    }
    input::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: var(--thumb);
      height: 2.25rem;
      margin-top: -0.8125rem;
      border: 0;
      background: var(--ink);
      box-shadow: inset -0.375rem 0 0 rgb(127 127 127 / 0.55);
    }
    input::-moz-range-thumb {
      width: var(--thumb);
      height: 2.25rem;
      border: 0;
      border-radius: 0;
      background: var(--ink);
      box-shadow: inset -0.375rem 0 0 rgb(127 127 127 / 0.55);
    }
    /* Two classes and a type, so the outline holds in both themes. */
    button.btn.ghost {
      box-shadow: inset 0 0 0 1.5px var(--ink);
    }
    button.btn.ghost[aria-pressed='true'] {
      background: var(--ok);
      color: var(--on-light);
      box-shadow: none;
    }
    @container (max-width: 459px) {
      .floor {
        --w: 12cqi;
        --tall: 60cqi;
        --deep: 5cqi;
      }
      .state {
        font-size: 0.875rem;
      }
      .long {
        display: none;
      }
      .controls {
        display: grid;
        gap: 0.75rem;
      }
    }
  `,
})
export class AllocateDemo {
  protected readonly max = MAX;
  protected readonly note = CREDIT;
  protected readonly tallest = TALLEST;
  protected readonly show = show;
  protected readonly amount = signal(7400);
  protected readonly credit = signal(0);
  protected readonly total = computed(() => this.amount() + this.credit());

  protected readonly rows = computed(() => {
    const cash = allocatePayment(this.amount(), OWED);
    const all = allocatePayment(this.total(), OWED);
    return INVOICES.map((invoice, i) => {
      const left = invoice.owed - all[i];
      const state = !left ? 'Paid' : all[i] ? `${show(left)} left` : 'Open';
      return { ...invoice, cash: cash[i], credit: all[i] - cash[i], left, state };
    });
  });

  /** Heights at which the payment block is cut: the running total of settled invoices. */
  protected readonly cuts = computed(() => {
    let at = 0;
    return OWED.map((owed) => {
      at += owed;
      return { at, shown: at < this.total() };
    });
  });

  protected readonly result = computed(() => {
    const rows = this.rows();
    const full = rows.filter((r) => !r.left).length;
    const part = rows.find((r) => r.left && r.left < r.owed);
    const spare = this.total() - OWED.reduce((a, b) => a + b, 0);
    if (!this.total()) return 'Nothing to allocate. All four invoices are open.';
    if (full === rows.length) {
      return `All four invoices paid in full.${spare ? ` ${show(spare)} left on account.` : ''}`;
    }
    const paid = full
      ? `${capital(WORDS[full])} ${full === 1 ? 'invoice' : 'invoices'} paid in full`
      : 'No invoice paid in full';
    if (!part) return `${paid}, ${WORDS[rows.length - full]} still open.`;
    return `${paid}, one in part. ${show(part.left)} still open on Invoice ${part.number}.`;
  });
}
