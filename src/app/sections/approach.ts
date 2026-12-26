import { ChangeDetectionStrategy, Component } from '@angular/core';
import { APPROACH } from '../data/profile';

@Component({
  selector: 'app-approach',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="approach" data-scene="page" class="section solid" aria-labelledby="app-h">
      <div class="wrap">
        <h2 id="app-h"><span class="ln">How I engineer</span></h2>
        <dl>
          @for (a of approach; track a.title) {
            <div>
              <dt>{{ a.title }}</dt>
              <dd>{{ a.text }}</dd>
            </div>
          }
        </dl>
      </div>
    </section>
  `,
  styles: `
    dl {
      margin-top: clamp(2.5rem, 6vw, 5rem);
    }
    dl > div {
      display: grid;
      gap: 0.5rem 3rem;
      padding-block: clamp(1.5rem, 2.6vw, 2.5rem);
      border-top: 1px solid var(--line);
    }
    dt {
      font-weight: 750;
      font-size: clamp(1.625rem, 3.4vw, 3.25rem);
      line-height: 1;
      letter-spacing: -0.03em;
      color: var(--ink);
      text-wrap: balance;
    }
    dd {
      max-width: 34rem;
      font-size: 1.1875rem;
    }
    @media (min-width: 60rem) {
      dl > div {
        grid-template-columns: 7fr 5fr;
        align-items: center;
      }
    }
  `,
})
export class Approach {
  protected readonly approach = APPROACH;
}
