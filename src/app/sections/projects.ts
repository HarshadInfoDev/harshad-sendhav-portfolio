import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PERSONAL, PROJECTS } from '../data/profile';
import { AllocateDemo } from '../demos/allocate';
import { ClausesDemo } from '../demos/clauses';
import { GameDemo } from '../demos/game';
import { OfflineDemo } from '../demos/offline';
import { PlayerDemo } from '../demos/player';
import { QuartersDemo } from '../demos/quarters';
import { SettleDemo } from '../demos/settle';
import { ValidateDemo } from '../demos/validate';
import { VisitDemo } from '../demos/visit';

/** Every project comes with something to try. Each preview's code loads when it scrolls into view. */
@Component({
  selector: 'app-projects',
  imports: [
    NgTemplateOutlet,
    AllocateDemo,
    ClausesDemo,
    GameDemo,
    OfflineDemo,
    PlayerDemo,
    QuartersDemo,
    SettleDemo,
    ValidateDemo,
    VisitDemo,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="projects" data-scene="night" class="section solid" aria-labelledby="proj-h">
      <div class="wrap">
        <h2 id="proj-h">
          <span class="ln">Projects you</span>&ngsp;<span class="ln">can press</span>
        </h2>

        <div class="group">
          <h3>At work</h3>
          <p>
            Employer projects, described in general terms. The previews use made-up data; code,
            screens and customer details stay private.
          </p>
        </div>
        <ng-container *ngTemplateOutlet="list; context: { $implicit: projects }" />

        <div class="group">
          <h3>On my own time</h3>
          <p>
            Personal projects, built with AI coding agents and reviewed by me. Previews use made-up
            data.
          </p>
        </div>
        <ng-container *ngTemplateOutlet="list; context: { $implicit: personal }" />
      </div>
    </section>

    <ng-template #list let-items>
      @for (p of items; track p.name) {
        <article>
          <div class="demo" data-tilt>
            @switch (p.demo) {
              @case ('validate') {
                @defer (hydrate on viewport) {
                  <app-demo-validate />
                }
              }
              @case ('allocate') {
                @defer (hydrate on viewport) {
                  <app-demo-allocate />
                }
              }
              @case ('visit') {
                @defer (hydrate on viewport) {
                  <app-demo-visit />
                }
              }
              @case ('clauses') {
                @defer (hydrate on viewport) {
                  <app-demo-clauses />
                }
              }
              @case ('offline') {
                @defer (hydrate on viewport) {
                  <app-demo-offline />
                }
              }
              @case ('settle') {
                @defer (hydrate on viewport) {
                  <app-demo-settle />
                }
              }
              @case ('quarters') {
                @defer (hydrate on viewport) {
                  <app-demo-quarters />
                }
              }
              @case ('game') {
                @defer (hydrate on viewport) {
                  <app-demo-game />
                }
              }
              @case ('player') {
                @defer (hydrate on viewport) {
                  <app-demo-player />
                }
              }
            }
          </div>
          <div class="text">
            <h4>{{ p.name }}</h4>
            <p class="kind">{{ p.kind }}</p>
            <p class="lede">{{ p.description }}</p>
            <p>{{ p.contribution }}</p>
            <ul class="bullets">
              @for (f of p.features; track f) {
                <li>{{ f }}</li>
              }
            </ul>
            <p class="stack"><strong>Built with</strong> {{ p.stack.join(', ') }}</p>
            <p class="hint no-print"><strong>Try it</strong> {{ p.hint }}</p>
          </div>
        </article>
      }
    </ng-template>
  `,
  styles: `
    h2 {
      max-width: 8em;
    }
    .group {
      display: grid;
      gap: 0.5rem 3rem;
      margin-top: clamp(3.5rem, 8vw, 7rem);
      padding-bottom: 1.25rem;
      border-bottom: 3px solid transparent;
      border-image: repeating-linear-gradient(
          90deg,
          var(--ink) 0 1.125rem,
          transparent 1.125rem 1.75rem
        )
        3;
    }
    .group p {
      max-width: 34rem;
    }
    article {
      display: grid;
      gap: 2rem clamp(2rem, 6vw, 7rem);
      padding-block: clamp(3rem, 8vw, 7.5rem);
    }
    article + article {
      border-top: 1px solid var(--line);
    }
    /* At least 5:4, taller when a preview needs it. Safari does not grow an aspect-ratio box. */
    .demo {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      min-width: 0;
      perspective: 90rem;
    }
    .demo::before {
      content: '';
      grid-area: 1 / 1;
      padding-bottom: 80%;
    }
    /* Skips painting the previews that are off screen: about 30 ms a frame on a mid-range phone. */
    .demo > * {
      grid-area: 1 / 1;
      content-visibility: auto;
      contain-intrinsic-height: auto 28rem;
    }
    @media (min-width: 48rem) {
      .demo > * {
        contain-intrinsic-height: auto 0;
      }
    }
    h4 {
      font-size: clamp(2.125rem, 4vw, 4rem);
      font-stretch: 108%;
      font-weight: 800;
      letter-spacing: -0.035em;
      line-height: 0.95;
      text-wrap: balance;
    }
    .kind {
      margin-block: 0.75rem 1.25rem;
      font-weight: 650;
      color: var(--light);
    }
    .lede + p {
      margin-top: 1rem;
    }
    .bullets {
      margin-block: 1.5rem;
    }
    .stack,
    .hint {
      padding-top: 0.75rem;
    }
    strong {
      display: block;
    }
    @media (min-width: 48rem) {
      .group {
        grid-template-columns: 1fr 1.4fr;
        align-items: end;
      }
    }
    @media (min-width: 64rem) {
      article {
        grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
        align-items: center;
      }
      article:nth-of-type(even) {
        grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
      }
      article:nth-of-type(even) .demo {
        order: 2;
      }
    }
    @media print {
      .demo {
        display: none !important;
      }
      article {
        padding-block: 1rem;
      }
    }
  `,
})
export class Projects {
  protected readonly projects = PROJECTS;
  protected readonly personal = PERSONAL;
}
