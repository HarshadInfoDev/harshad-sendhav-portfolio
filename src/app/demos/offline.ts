import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { receive } from './logic';

interface Message {
  id: number;
  text: string;
  state: 'waiting' | 'crossing' | 'seen';
}

const LINES = [
  'Pushed the fix',
  'Can you review it?',
  'Tests are green',
  'Deploying at four',
  'Logs look clean',
  'Merged to main',
];
const CROSSING_MS = 700;

/** Realtime Chat: messages written while the connection is cut wait, then cross in order, once each. */
@Component({
  selector: 'app-demo-offline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="view">
      <div class="scene">
        <section class="slab me" aria-label="Your device">
          <i class="shade"></i><i class="side"></i><i class="top"></i>
          <div class="face">
            <p class="who">You</p>
            <ol>
              @for (m of sent(); track m.id) {
                <li [class.wait]="m.state === 'waiting'">
                  <span>{{ m.text }}</span>
                  <small>
                    @if (m.state === 'waiting') {
                      <svg viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M6 1a5 5 0 1 0 .01 0zM6 3.500V6l2 1.300" />
                      </svg>
                    }
                    {{ label[m.state] }}
                  </small>
                </li>
              }
            </ol>
          </div>
        </section>

        <div class="link" [class.cut]="!online()" aria-hidden="true">
          <svg class="taut" viewBox="0 0 100 40" preserveAspectRatio="none">
            <path d="M0 6Q50 12 100 6" />
          </svg>
          <svg class="loose l" viewBox="0 0 100 40" preserveAspectRatio="none">
            <path d="M0 6C16 9 21 22 19 39" />
          </svg>
          <svg class="loose r" viewBox="0 0 100 40" preserveAspectRatio="none">
            <path d="M100 6C82 8 76 17 80 31" />
          </svg>
          <i class="knot l"></i><i class="knot r"></i>
          @if (crossing(); as m) {
            <i class="parcel"></i>
          }
        </div>

        <section class="slab them" aria-label="Asha’s device">
          <i class="shade"></i><i class="side"></i><i class="top"></i>
          <div class="face">
            <p class="who">Asha</p>
            <ol>
              @for (m of arrived(); track m.id) {
                <li>
                  <span>{{ m.text }}</span><small>Received once</small>
                </li>
              }
            </ol>
          </div>
        </section>
      </div>
    </div>

    <p class="status" aria-live="polite" [class.off]="!online()">
      @if (online()) {
        Connected, {{ inbox().length }} seen
      } @else {
        <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" /></svg>
        Connection cut, {{ waiting() }} waiting
      }
    </p>

    <form (submit)="send($event)">
      <label class="sr" for="offline-text">Message to Asha</label>
      <input
        id="offline-text"
        type="text"
        maxlength="60"
        autocomplete="off"
        [value]="draft()"
        (input)="draft.set($any($event.target).value)"
      />
      <button class="btn small" type="submit">Send</button>
      <button class="btn small ghost" type="button" (click)="toggle()">
        {{ online() ? 'Cut the connection' : 'Reconnect' }}
      </button>
    </form>
  `,
  styles: `
    :host {
      --on: rgb(255 255 255 / 0.96);
      --w: 38cqi;
      --h: 57cqi;
      --d: 11cqi;
      --turn: 27deg;
      --z: -8.6cqi;
      --edge: 37.4cqi;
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
    }
    .view {
      flex: 1;
      display: grid;
      align-items: center;
      perspective: 150cqi;
      perspective-origin: 50% 20%;
    }
    .scene,
    .slab,
    .link {
      transform-style: preserve-3d;
    }
    .scene {
      position: relative;
      height: calc(var(--h) + 7cqi);
      transform: rotateX(-7deg);
    }
    .slab {
      position: absolute;
      top: 5cqi;
      width: var(--w);
      height: var(--h);
    }
    .me {
      left: 1.5cqi;
      transform: rotateY(var(--turn));
    }
    .them {
      right: 1.5cqi;
      transform: rotateY(calc(var(--turn) * -1));
    }
    .side,
    .top,
    .shade {
      position: absolute;
      top: 0;
      left: 0;
    }
    .side {
      width: var(--d);
      height: 100%;
      transform-origin: 0 0;
      transform: rotateY(90deg);
      background: var(--lacquer);
      box-shadow: inset 0 0 0 100cqi rgb(0 0 0 / 0.2);
    }
    .them .side {
      left: 100%;
      background: var(--lacquer-2);
      box-shadow: none;
    }
    .top {
      width: 100%;
      height: var(--d);
      transform-origin: 0 0;
      transform: rotateX(-90deg);
      background: var(--lacquer);
      box-shadow: inset 0 0 0 100cqi rgb(255 255 255 / 0.22);
    }
    .shade {
      top: calc(100% + 0.5cqi);
      left: 4%;
      width: 112%;
      height: 26cqi;
      transform-origin: 0 0;
      transform: rotateX(-90deg) translateY(-4cqi);
      background: var(--shadow);
      filter: blur(1.4cqi);
    }
    .face {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      padding: 2.6cqi;
      background: var(--lacquer);
      color: var(--on);
      outline: 2px dashed rgb(255 255 255 / 0.5);
      outline-offset: -1.3cqi;
    }
    .who {
      padding: 0.2cqi 0.6cqi 0;
      font-size: clamp(1.375rem, 7cqi, 3.5rem);
      font-stretch: 112%;
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1;
    }
    ol {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      gap: 1.5cqi;
      min-height: 0;
      padding: 0 0.5cqi 0.5cqi;
    }
    li {
      display: grid;
      padding: 1.1cqi 1.7cqi 0.8cqi;
      background: rgb(255 255 255 / 0.95);
      color: var(--lacquer-2);
      box-shadow:
        1px 1px 0 var(--lacquer-2),
        2px 2px 0 var(--lacquer-2),
        3px 3px 0 var(--lacquer-2),
        4px 4px 0 var(--lacquer-2);
      font-size: clamp(0.9375rem, 3.3cqi, 1.625rem);
      font-stretch: 82%;
      font-weight: 650;
      line-height: 1.15;
      overflow-wrap: anywhere;
    }
    li.wait {
      background: none;
      color: var(--on);
      box-shadow: none;
      outline: 2px dashed var(--on);
      outline-offset: -2px;
    }
    small {
      display: inline-flex;
      align-items: center;
      gap: 0.25em;
      font-size: clamp(0.875rem, 2.4cqi, 1.125rem);
      font-weight: 500;
    }
    small svg,
    .status svg {
      width: 0.875em;
      height: 0.875em;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.5;
    }
    .status svg {
      stroke-width: 2.5;
    }

    .link {
      position: absolute;
      top: calc(5cqi + var(--h) * 0.24);
      left: var(--edge);
      right: var(--edge);
      height: 24cqi;
      transform: translateZ(var(--z));
    }
    .link svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      fill: none;
      stroke: var(--ink);
      stroke-width: clamp(4px, 1cqi, 8px);
    }
    .link path {
      vector-effect: non-scaling-stroke;
      stroke-dasharray: 2.6cqi 1.5cqi;
    }
    .loose,
    .cut .taut {
      opacity: 0;
    }
    .cut .loose {
      opacity: 1;
    }
    .loose.l {
      transform-origin: 0 15%;
    }
    .loose.r {
      transform-origin: 100% 15%;
    }
    .cut .loose.l {
      animation: drop 1.1s ease-out;
      --from: -68deg;
      --over: 14deg;
    }
    .cut .loose.r {
      animation: drop 1.3s ease-out;
      --from: 62deg;
      --over: -16deg;
    }
    @keyframes drop {
      0% {
        transform: rotate(var(--from));
      }
      34% {
        transform: rotate(var(--over));
      }
      58% {
        transform: rotate(calc(var(--over) * -0.5));
      }
      80% {
        transform: rotate(calc(var(--over) * 0.2));
      }
    }
    .knot {
      position: absolute;
      top: 3.6cqi;
      margin: -1.1cqi;
      width: 2.2cqi;
      height: 2.2cqi;
      background: var(--ink);
    }
    .knot.l {
      left: 0;
    }
    .knot.r {
      left: 100%;
    }
    .parcel {
      position: absolute;
      top: 1cqi;
      left: 0;
      width: 100%;
      animation: travel 0.7s cubic-bezier(0.45, 0, 0.5, 1) both;
    }
    .parcel::before {
      content: '';
      position: absolute;
      left: -5cqi;
      width: 10cqi;
      height: 6.4cqi;
      background: var(--light);
      box-shadow:
        2px 2px 0 var(--lacquer-2),
        4px 4px 0 var(--lacquer-2),
        6px 6px 0 var(--lacquer-2);
    }
    @keyframes travel {
      50% {
        transform: translate(50%, 1.6cqi);
      }
      100% {
        transform: translate(100%, 0);
      }
    }

    .status {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.4em;
      color: var(--ink);
      font-size: clamp(1rem, 3cqi, 1.375rem);
      font-stretch: 82%;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }
    .status.off {
      color: var(--warn);
    }
    form {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      padding-bottom: 0.375rem;
    }
    input {
      flex: 1 1 8rem;
      min-width: 0;
      min-height: 2.75rem;
      padding: 0.125rem 0.875rem 0;
      border: 0;
      border-bottom: 2px dashed var(--ink);
      border-radius: 0;
      background: var(--stage-2);
      color: var(--ink);
      font: inherit;
      font-size: 1rem;
    }
    form .ghost {
      box-shadow: inset 0 0 0 1.5px var(--ink);
    }
    @container (max-width: 37.5rem) {
      li:nth-last-child(n + 4) {
        display: none;
      }
      .ghost {
        flex: 1 1 100%;
      }
    }
    @container (max-width: 28.75rem) {
      .view {
        --w: 42.5cqi;
        --h: 72cqi;
        --d: 13cqi;
        --turn: 17deg;
        --z: -6.2cqi;
        --edge: 42.5cqi;
      }
      li {
        padding: 1.6cqi 2cqi 1.1cqi;
        font-stretch: 76%;
      }
      .face {
        padding: 4cqi 3cqi 3cqi;
      }
      ol {
        gap: 2.2cqi;
      }
    }
  `,
})
export class OfflineDemo {
  protected readonly label = { waiting: 'Waiting', crossing: 'Sending', seen: 'Seen' } as const;
  protected readonly online = signal(true);
  private readonly messages = signal<Message[]>([
    { id: 1, text: 'Build passed', state: 'seen' },
    { id: 2, text: 'API is live', state: 'seen' },
  ]);
  /** What Asha's device holds. It keeps the first copy of each id, whatever arrives. */
  protected readonly inbox = signal<Message[]>(this.messages());
  protected readonly draft = signal(LINES[0]);

  protected readonly sent = computed(() => this.messages().slice(-4));
  protected readonly arrived = computed(() => this.inbox().slice(-4));
  protected readonly waiting = computed(
    () => this.messages().filter((m) => m.state === 'waiting').length,
  );
  protected readonly crossing = computed(() => this.messages().find((m) => m.state === 'crossing'));

  private line = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected send(event: Event): void {
    event.preventDefault();
    const text = this.draft().trim() || LINES[this.line];
    this.messages.update((all) => [...all, { id: all.length + 1, text, state: 'waiting' }]);
    this.line = (this.line + 1) % LINES.length;
    this.draft.set(LINES[this.line]);
    this.next();
  }

  protected toggle(): void {
    this.online.update((on) => !on);
    if (this.online()) return this.next();
    // Cut mid-air: nobody knows whether it arrived, so it goes back in the queue under the same id.
    clearTimeout(this.timer);
    this.messages.update((all) =>
      all.map((m) => (m.state === 'crossing' ? { ...m, state: 'waiting' } : m)),
    );
  }

  /** Sends the oldest waiting message, one at a time, so the order holds. */
  private next(): void {
    const message = this.messages().find((m) => m.state === 'waiting');
    if (!this.online() || this.crossing() || !message) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return this.deliver(message);
    this.mark(message.id, 'crossing');
    this.timer = setTimeout(() => this.deliver(message), CROSSING_MS);
  }

  private deliver(message: Message): void {
    this.inbox.update((inbox) => receive(inbox, message));
    this.mark(message.id, 'seen');
    this.next();
  }

  private mark(id: number, state: Message['state']): void {
    this.messages.update((all) => all.map((m) => (m.id === id ? { ...m, state } : m)));
  }
}
