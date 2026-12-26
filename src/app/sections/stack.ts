import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TRACE } from '../data/profile';

/** One invoice, five layers. The scroll position moves the invoice through the 3D stack. */
@Component({
  selector: 'app-stack',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="stack" aria-labelledby="stack-h">
      <div class="wrap">
        <h2 id="stack-h">
          <span class="ln">Follow one invoice</span>
          <span class="ln">through the stack I build</span>
        </h2>
        <div class="grid">
          <div class="figure">
            <div class="slot" data-slot="stack">
              <img
                src="portrait/stack-poster.webp"
                loading="lazy"
                width="1200"
                height="1200"
                alt="Five slabs of blocks, one above the other: screen, services, database, ERP bridge and real-time messages"
              />
            </div>
          </div>
          <ol>
            @for (step of steps; track step.layer) {
              <li data-layer>
                <p class="layer">{{ step.layer }}</p>
                <h3>{{ step.title }}</h3>
                <p class="lede">{{ step.text }}</p>
              </li>
            }
          </ol>
        </div>
      </div>
    </section>
  `,
  styles: `
    section {
      position: relative;
      padding-top: clamp(4rem, 10vw, 9rem);
    }
    /* The lamp's pool dims into the next section instead of ending at an edge. */
    section::after {
      content: '';
      position: absolute;
      inset: auto 0 0;
      height: 60svh;
      background: linear-gradient(transparent, var(--stage));
      pointer-events: none;
    }
    h2 {
      position: relative;
      z-index: 2;
      max-width: 13em;
      font-size: clamp(2.5rem, 6vw, 6rem);
    }
    .layer {
      margin-bottom: 0.375rem;
      font-size: clamp(1.125rem, 1.5vw, 1.375rem);
      font-weight: 650;
      color: var(--light);
    }
    h3 {
      margin-bottom: 0.75rem;
      font-size: clamp(2rem, 4vw, 3.75rem);
      font-stretch: 112%;
      font-weight: 800;
      letter-spacing: -0.035em;
    }
    .lede {
      max-width: 30rem;
    }
    /* Phones: the stack stays at the top and the steps pass under its backdrop. */
    .figure {
      position: sticky;
      top: var(--head);
      z-index: 1;
      margin: 1.5rem calc(var(--gutter) * -1) 0;
      background: var(--stage);
      border-bottom: 3px solid transparent;
      border-image: repeating-linear-gradient(
          90deg,
          var(--line) 0 1.125rem,
          transparent 1.125rem 1.75rem
        )
        3;
    }
    .slot {
      height: min(44svh, 26rem);
      margin-inline: 1rem;
    }
    ol {
      position: relative;
      z-index: 0;
      padding-bottom: 12svh;
    }
    li {
      min-height: 50svh;
      display: grid;
      align-content: center;
      justify-items: start;
    }
    @media (min-width: 60rem) {
      .grid {
        display: grid;
        grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
        gap: clamp(2rem, 5vw, 6rem);
      }
      .figure {
        order: 2;
        top: 0;
        height: 100svh;
        margin: 0;
        display: grid;
        align-items: center;
        background: none;
        border: 0;
        margin-right: calc(var(--gutter) * -0.5);
      }
      .slot {
        height: 88svh;
        margin: 0;
      }
      ol {
        z-index: 2;
        padding: 0;
      }
      li {
        min-height: 88svh;
      }
    }
  `,
})
export class Stack {
  protected readonly steps = TRACE;
}
