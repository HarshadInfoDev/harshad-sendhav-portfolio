import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';

const HOP_MS = 420;

const MODULES = [
  {
    name: 'Patient Management',
    note: 'The visit opens here. The patient record goes on to the doctor.',
  },
  {
    name: 'Doctor Workbench',
    note: 'The doctor opens the record and sends a test request to the laboratory.',
  },
  {
    name: 'Laboratory Integration',
    note: 'The lab result returns to the doctor through an API.',
  },
  { name: 'Accounting', note: 'Charges from the visit arrive here for billing.' },
];

/**
 * Hospital Management System: one visit crossing four modules.
 * Everything stands on one tilted plane. Module positions are in cqi on that plane,
 * so the same geometry serves every width.
 */
@Component({
  selector: 'app-demo-visit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame">
      <div class="scene">
        <div class="plane" [attr.data-at]="at()">
          <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            @for (l of threads; track $index; let i = $index) {
              <line
                [class.done]="i < at()"
                [attr.x1]="l[0]"
                [attr.y1]="l[1]"
                [attr.x2]="l[2]"
                [attr.y2]="l[3]"
              />
            }
          </svg>
          @for (m of modules; track m.name; let i = $index) {
            <i class="cast" [class]="'m' + i"></i>
            <button
              type="button"
              [class]="'block m' + i"
              [class.on]="at() === i"
              [attr.aria-pressed]="goal() === i"
              (click)="go(i)"
            >
              <span class="left"></span>
              <span class="front"></span>
              <span class="top">{{ m.name }}</span>
            </button>
          }
          <div class="token" aria-hidden="true">
            <i class="left"></i><i class="front"></i><i class="top"></i>
          </div>
        </div>
      </div>
      <div class="foot">
        <p aria-live="polite">{{ note() }}</p>
        <button type="button" class="btn small" (click)="next()">
          {{ goal() === modules.length - 1 ? 'Start again' : 'Next step' }}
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
      min-height: 80cqi;
    }
    i {
      display: block;
    }
    .scene {
      position: absolute;
      inset: 0;
      transform-style: preserve-3d;
      /* The far half of the plane lies behind this box, which must not take its clicks. */
      pointer-events: none;
    }
    .plane {
      --bw: 31cqi;
      --bd: 20cqi;
      --rise: 12cqi;
      position: absolute;
      left: 49.6%;
      top: 30.5cqi;
      width: 100cqi;
      height: 100cqi;
      margin: -50cqi 0 0 -50cqi;
      transform-style: preserve-3d;
      transform: rotateX(44deg) rotateZ(-24deg);
      pointer-events: none;
    }
    /* Centres on the plane. */
    .m0,
    .plane[data-at='0'] {
      --x: 27.9cqi;
      --y: 23.4cqi;
    }
    .m1,
    .plane[data-at='1'] {
      --x: 75.9cqi;
      --y: 50.9cqi;
    }
    .m2,
    .plane[data-at='2'] {
      --x: 19.4cqi;
      --y: 62.2cqi;
    }
    .m3,
    .plane[data-at='3'] {
      --x: 65.3cqi;
      --y: 91.8cqi;
    }
    svg {
      position: absolute;
      inset: 0;
      overflow: visible;
    }
    line {
      stroke: var(--ink);
      stroke-width: 1;
      stroke-dasharray: 2.8 1.7;
    }
    .done {
      stroke: var(--ok);
    }
    .cast,
    .block {
      position: absolute;
      left: calc(var(--x) - var(--bw) / 2);
      top: calc(var(--y) - var(--bd) / 2);
      width: var(--bw);
      height: var(--bd);
    }
    .cast {
      background: var(--shadow);
      filter: blur(1.6cqi);
      transform: translate3d(2.5cqi, 3cqi, 0);
    }
    .block {
      --c: var(--lacquer);
      --h: var(--rise);
      padding: 0;
      border: 0;
      background: none;
      transform-style: preserve-3d;
      transform: scaleZ(0.5);
      transition: transform 0.5s var(--ease);
      cursor: pointer;
      pointer-events: auto;
    }
    .block:hover:not(.on) {
      transform: scaleZ(0.62);
    }
    .block.on {
      transform: none;
    }
    .left,
    .front,
    .top {
      position: absolute;
    }
    .top {
      inset: 0;
      display: flex;
      align-items: flex-start;
      padding: 1.5cqi 7cqi 0 1.8cqi;
      background: var(--c);
      box-shadow: 0 0 0 0.5px var(--c);
      color: rgb(255 255 255 / 0.97);
      font-size: max(0.9375rem, 4.5cqi);
      font-stretch: 88%;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1;
      text-align: left;
      transform: translateZ(var(--h));
    }
    .front {
      left: -0.5px;
      top: 100%;
      width: calc(100% + 0.5px);
      height: var(--h);
      background: linear-gradient(rgb(0 0 0 / 0.3) 0 0) var(--c);
      transform-origin: top;
      transform: translateZ(var(--h)) rotateX(-90deg);
    }
    .left {
      right: 100%;
      top: 0;
      width: var(--h);
      height: 100%;
      background: linear-gradient(rgb(0 0 0 / 0.12) 0 0) var(--c);
      transform-origin: right;
      transform: translateZ(var(--h)) rotateY(-90deg);
    }
    .token .top {
      padding: 0;
    }
    .token {
      --c: var(--ok);
      --h: 4.6cqi;
      position: absolute;
      left: 9.4cqi;
      top: 3.6cqi;
      width: 5.4cqi;
      height: 5.4cqi;
      transform-style: preserve-3d;
      transform: translate3d(var(--x), var(--y), var(--rise));
      transition: transform 0.42s var(--ease);
    }
    .foot {
      position: absolute;
      inset: auto 0 0.375rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    p {
      margin: 0;
      min-height: 2.4em;
      color: var(--ink);
      font-size: max(1.0625rem, 3.1cqi);
      font-stretch: 88%;
      font-weight: 600;
      line-height: 1.2;
      text-wrap: balance;
    }
    .block:focus-visible {
      outline: none;
    }
    .block:focus-visible .top {
      outline: 3px solid var(--ink);
      outline-offset: 3px;
    }
    @container (max-width: 459px) {
      .scene {
        position: relative;
        height: 73cqi;
      }
      .foot {
        position: relative;
        inset: auto;
        padding-bottom: 0.5rem;
      }
      p {
        min-height: 3.6em;
      }
    }
  `,
})
export class VisitDemo {
  protected readonly modules = MODULES;
  /** Centre to centre, matching --x and --y above. */
  protected readonly threads = [
    [27.9, 23.4, 75.9, 50.9],
    [75.9, 50.9, 19.4, 62.2],
    [19.4, 62.2, 65.3, 91.8],
  ];
  /** Where the token stands now, and where it is heading. */
  protected readonly at = signal(1);
  protected readonly goal = signal(1);
  protected readonly note = computed(() => MODULES[this.goal()].note);

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected next(): void {
    this.go((this.goal() + 1) % MODULES.length);
  }

  protected go(i: number): void {
    clearTimeout(this.timer);
    this.goal.set(i);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) this.at.set(i);
    else this.step();
  }

  /** One module at a time, so the token always follows the stitch. */
  private step(): void {
    const gap = Math.sign(this.goal() - this.at());
    if (!gap) return;
    this.at.update((n) => n + gap);
    this.timer = setTimeout(() => this.step(), HOP_MS);
  }
}
