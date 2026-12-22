import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TRACE } from '../data/profile';

/** The layers of one feature. Plays through once, then follows the visitor's choice. */
@Component({
  selector: 'app-stack-trace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure>
      <figcaption>Follow one invoice through the stack I build</figcaption>
      <ol>
        @for (step of steps; track step.layer; let i = $index) {
          <li [class.on]="i === current()" [style.z-index]="steps.length - i">
            <button type="button" (click)="pick(i)" [attr.aria-pressed]="i === current()">
              <svg viewBox="0 0 160 92" aria-hidden="true" focusable="false">
                <path class="side" d="M4 42v10l76 38 76-38V42L80 80z" />
                <path class="top" d="M80 4l76 38-76 38L4 42z" />
                <path class="grid" d="M42 23l76 38M118 23L42 61" />
              </svg>
              <span class="name">{{ step.layer }}</span>
            </button>
          </li>
        }
      </ol>
      <div class="detail">
        <p class="title">{{ detail().title }}</p>
        <p>{{ detail().text }}</p>
      </div>
    </figure>
  `,
  styleUrl: './stack-trace.scss',
})
export class StackTrace {
  protected readonly steps = TRACE;
  protected readonly current = signal(0);
  protected readonly detail = computed(() => this.steps[this.current()]);
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.timer = setInterval(() => {
        if (this.current() < this.steps.length - 1) this.current.update((i) => i + 1);
        else {
          clearInterval(this.timer);
          this.current.set(0);
        }
      }, 2600);
    });
  }

  protected pick(index: number): void {
    clearInterval(this.timer);
    this.current.set(index);
  }
}
