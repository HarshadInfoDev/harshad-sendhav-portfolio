import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

/** Block prints: `ground` covers the sleeve, then `dark` and `white` are printed over it. */
const TRACKS = [
  {
    name: 'Morning build',
    seconds: 194,
    paper: false,
    dark: 'M0 64h100v36H0z',
    white:
      'M50 18a34 34 0 0 1 34 34H70a20 20 0 0 0-40 0H16a34 34 0 0 1 34-34zM50 40a12 12 0 0 1 12 12H38a12 12 0 0 1 12-12zM12 58h76v6H12zM22 71h56v6H22zM32 84h36v6H32z',
  },
  {
    name: 'Quiet deploy',
    seconds: 221,
    paper: true,
    dark: 'M10 10h40v40a40 40 0 0 1-40-40zM50 50h40a40 40 0 0 1-40 40z',
    white: '',
  },
  {
    name: 'Green pipeline',
    seconds: 208,
    paper: false,
    dark: 'M0 30h44v16H0zM56 54h44v16H56z',
    white:
      'M0 14h58a16 16 0 0 1 16 16v24h-16V34a4 4 0 0 0-4-4H0zM100 86H42a16 16 0 0 1-16-16V46h16v20a4 4 0 0 0 4 4h54zM80 12h12v12H80zM8 76h12v12H8z',
  },
  {
    name: 'Late review',
    seconds: 247,
    paper: false,
    dark: 'M50 0h50v100H50z',
    white: 'M50 14a36 36 0 0 1 0 72zM50 30a20 20 0 0 0 0 40zM10 10h12v12H10zM78 78h12v12H78z',
  },
  {
    name: 'Clean rebase',
    seconds: 176,
    paper: true,
    dark: 'M10 90V66h20V46h20V26h20V10h20v24H78v20H58v20H38v16z',
    white: '',
  },
];

/** The level each bar reaches, in tenths, and how long it takes: fixed, so every visit looks the same. */
const BARS = [4, 7, 5, 9, 6, 8, 10, 7, 9, 5, 8, 6, 7, 4].map((peak, i) => ({
  rest: 0.18 + ((i * 7) % 5) * 0.05,
  peak: peak / 10,
  time: `${0.62 + ((i * 5) % 7) * 0.09}s`,
  delay: `${-((i * 3) % 11) * 0.13}s`,
}));

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** VibePlay: five sleeves on a shelf. The chosen one turns to face you; the shelf's stitch is the progress. */
@Component({
  selector: 'app-demo-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="view">
      <ul class="rack" aria-label="Tracks">
        @for (t of tracks; track t.name; let i = $index) {
          <li
            class="sleeve"
            [class.before]="i < index()"
            [class.after]="i > index()"
            [class.paper]="t.paper"
            [style.--i]="i"
          >
            <i class="shade"></i><i class="edge near"></i><i class="edge far"></i
            ><i class="edge top"></i>
            <button
              type="button"
              [attr.aria-label]="t.name"
              [attr.aria-current]="i === index() ? 'true' : null"
              (click)="choose(i)"
            >
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path class="dark" [attr.d]="t.dark" />
                <path class="white" [attr.d]="t.white" />
              </svg>
            </button>
          </li>
        }
      </ul>
      <div class="shelf">
        <i class="lid"></i>
        <div class="stitch" aria-hidden="true">
          <i class="done" [style.transform]="'translateX(' + (progress() - 100) + '%)'"
            ><i [style.transform]="'translateX(' + (100 - progress()) + '%)'"></i
          ></i>
        </div>
      </div>
    </div>

    <div class="now">
      <p class="title" aria-live="polite">{{ track().name }}</p>
      <p class="time">{{ time() }} of {{ length() }}, silent preview</p>
    </div>

    <div class="deck">
      <div class="controls">
        <button
          type="button"
          class="play"
          (click)="playing.set(!playing())"
          [attr.aria-label]="playing() ? 'Pause' : 'Play'"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              class="solid"
              [attr.d]="playing() ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 3.500v17l14-8.500z'"
            />
          </svg>
        </button>
        <button type="button" aria-label="Previous" (click)="go(-1)">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path class="solid" d="M4 4h3v16H4zM20 4v16L8 12z" />
          </svg>
        </button>
        <button type="button" aria-label="Next" (click)="go(1)">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path class="solid" d="M17 4h3v16h-3zM4 4v16l12-8z" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Shuffle"
          [attr.aria-pressed]="shuffle()"
          (click)="shuffle.set(!shuffle())"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 7h4l9 10h5M3 17h4l3-3.300M13 10.300L16 7h5M18 4l3 3-3 3M18 14l3 3-3 3" />
          </svg>
        </button>
      </div>
      <div class="meter" [class.live]="playing() && visible()" aria-hidden="true">
        @for (b of bars; track $index) {
          <i
            [style.--rest]="b.rest"
            [style.--peak]="b.peak"
            [style.animation-duration]="b.time"
            [style.animation-delay]="b.delay"
          ></i>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      --on: rgb(255 255 255 / 0.96);
      --s: 44cqi;
      --gap: 12.4cqi;
      --d: 4.4cqi;
      --sel: var(--light);
      --sel-ink: var(--on-light);
      display: grid;
      grid-template-columns: 1fr auto;
      align-content: space-between;
      gap: 0.75rem 1rem;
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
    .view,
    .deck {
      grid-column: 1 / -1;
    }
    .view {
      position: relative;
      height: calc(var(--s) + 12cqi);
      perspective: 130cqi;
      perspective-origin: 50% -25%;
    }
    .rack {
      position: absolute;
      inset: 5cqi 0 auto;
      height: var(--s);
      transform-style: preserve-3d;
    }
    /* Each sleeve has a fixed place on the shelf; the ones after the chosen sleeve make room for it. */
    .sleeve {
      position: absolute;
      top: 0;
      left: 3.2cqi;
      width: var(--s);
      height: var(--s);
      transform-style: preserve-3d;
      transform: translate3d(calc(var(--i) * var(--gap)), 0, 0);
      transition: transform 0.55s var(--ease);
    }
    .before {
      transform: translate3d(calc(var(--i) * var(--gap) - 12cqi), 0, -20cqi) rotateY(66deg);
    }
    .after {
      transform: translate3d(calc(var(--i) * var(--gap) + 12cqi), 0, -20cqi) rotateY(-66deg);
    }
    .sleeve button,
    .edge,
    .shade {
      position: absolute;
    }
    .sleeve button {
      inset: 0;
      padding: 0;
      border: 0;
      background: var(--lacquer);
      cursor: pointer;
    }
    .sleeve button:focus-visible {
      outline-offset: -6px;
    }
    .paper button {
      box-shadow: inset 0 0 0 30cqi rgb(255 255 255 / 0.92);
    }
    .sleeve svg {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
    }
    .dark {
      fill: var(--lacquer-2);
    }
    .white {
      fill: rgb(255 255 255 / 0.94);
    }
    .edge {
      background: var(--lacquer-2);
      transform-origin: 0 0;
    }
    .near,
    .far {
      top: 0;
      left: 0;
      width: var(--d);
      height: 100%;
      transform: rotateY(90deg);
    }
    .near {
      background: var(--lacquer);
    }
    .far {
      left: 100%;
      box-shadow: inset 0 0 0 10cqi rgb(0 0 0 / 0.3);
    }
    .edge.top {
      top: 0;
      left: 0;
      width: 100%;
      height: var(--d);
      background: var(--lacquer);
      box-shadow: inset 0 0 0 10cqi rgb(255 255 255 / 0.24);
      transform: rotateX(-90deg);
    }
    .shade {
      top: 100%;
      left: 0;
      width: 100%;
      height: 12cqi;
      background: var(--shadow);
      filter: blur(1cqi);
      transform-origin: 0 0;
      transform: translateY(-1px) rotateX(-90deg) translate(3cqi, -4cqi);
    }
    .shelf {
      position: absolute;
      inset: auto 0 0;
      height: 5cqi;
      background: var(--lacquer-2);
      transform-style: preserve-3d;
      transform: translateZ(1px);
    }
    .lid {
      position: absolute;
      left: 0;
      bottom: 100%;
      width: 100%;
      height: 3cqi;
      background: var(--lacquer);
      transform-origin: 50% 100%;
      z-index: -1;
    }
    .stitch,
    .stitch::before,
    .done,
    .done i {
      position: absolute;
      inset: 0;
    }
    .stitch {
      inset: 1.7cqi 2cqi;
      overflow: hidden;
    }
    .stitch::before,
    .done i {
      content: '';
      border-top: 1.4cqi dashed rgb(255 255 255 / 0.28);
    }
    .done {
      overflow: hidden;
    }
    .done i {
      border-color: var(--on);
    }

    .now {
      grid-column: 1 / -1;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      column-gap: 1rem;
    }
    .title {
      color: var(--ink);
      font-size: clamp(1.625rem, 6.4cqi, 3.25rem);
      font-stretch: 112%;
      font-weight: 800;
      letter-spacing: -0.035em;
      line-height: 1;
    }
    .time {
      font-size: clamp(1rem, 2.8cqi, 1.25rem);
      font-stretch: 82%;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }
    .deck {
      display: flex;
      align-items: flex-end;
      gap: 1.5rem;
      padding-bottom: 0.375rem;
    }
    .controls {
      display: flex;
      gap: 0.5rem;
    }
    .controls button {
      display: grid;
      place-items: center;
      width: 3.25rem;
      height: 3.25rem;
      padding: 0;
      border: 0;
      background: var(--lacquer);
      color: var(--on);
      box-shadow: 0 0.375rem 0 var(--lacquer-2);
      cursor: pointer;
      transition: transform 0.12s var(--ease);
    }
    .controls .play {
      width: 5rem;
      background: var(--btn);
      color: var(--btn-ink);
    }
    .controls button:active {
      transform: translateY(0.25rem);
    }
    .controls [aria-pressed='true'] {
      background: var(--sel);
      color: var(--sel-ink);
      box-shadow: none;
      transform: translateY(0.375rem);
      outline: 2px dashed var(--sel-ink);
      outline-offset: -6px;
    }
    .controls svg {
      width: 1.5rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
    }
    .solid {
      fill: currentColor;
      stroke: none;
    }
    .meter {
      flex: 1;
      display: flex;
      gap: 0.8cqi;
      height: 4.5rem;
      overflow: hidden;
    }
    .meter i {
      flex: 1;
      background: var(--lacquer);
      box-shadow: inset -0.7cqi 0 0 var(--lacquer-2);
      transform-origin: 50% 100%;
      transform: scaleY(var(--rest));
      animation: level 0.8s ease-in-out infinite alternate paused;
    }
    .live i {
      animation-play-state: running;
    }
    @keyframes level {
      from {
        transform: scaleY(var(--rest));
      }
      to {
        transform: scaleY(var(--peak));
      }
    }
    @container (max-width: 28.75rem) {
      .time {
        flex: 1 1 100%;
      }
      .deck {
        flex-wrap: wrap;
      }
      .meter {
        flex: 1 1 100%;
        order: -1;
        height: 2.5rem;
      }
    }
  `,
})
export class PlayerDemo {
  protected readonly tracks = TRACKS;
  protected readonly bars = BARS;
  protected readonly index = signal(2);
  protected readonly playing = signal(false);
  protected readonly shuffle = signal(false);
  protected readonly visible = signal(true);
  private readonly elapsed = signal(76);

  protected readonly track = computed(() => TRACKS[this.index()]);
  protected readonly progress = computed(() => (this.elapsed() / this.track().seconds) * 100);
  protected readonly time = computed(() => clock(this.elapsed()));
  protected readonly length = computed(() => clock(this.track().seconds));

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let onScreen = true;
      const update = () => this.visible.set(onScreen && !document.hidden);
      const observer = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        update();
      });
      observer.observe(host);
      document.addEventListener('visibilitychange', update);
      const timer = setInterval(() => this.tick(), 1000);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', update);
        clearInterval(timer);
      });
    });
  }

  protected choose(index: number): void {
    this.index.set(index);
    this.elapsed.set(0);
  }

  protected go(by: 1 | -1): void {
    const count = TRACKS.length;
    // Shuffle steps over at least one sleeve, so it never repeats the current track.
    const step = this.shuffle() ? 1 + Math.floor(Math.random() * (count - 1)) : by;
    this.choose((this.index() + step + count) % count);
  }

  private tick(): void {
    if (!this.playing() || !this.visible()) return;
    if (this.elapsed() + 1 >= this.track().seconds) this.go(1);
    else this.elapsed.update((s) => s + 1);
  }
}
