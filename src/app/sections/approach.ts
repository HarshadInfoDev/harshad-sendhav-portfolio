import { ChangeDetectionStrategy, Component } from '@angular/core';
import { APPROACH } from '../data/profile';

@Component({
  selector: 'app-approach',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="approach" class="section tint" aria-labelledby="app-h">
      <div class="wrap split">
        <h2 id="app-h">How I engineer</h2>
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
      display: grid;
      gap: 2rem 3rem;
    }
    dt {
      font-weight: 700;
      font-size: 1.1875rem;
      letter-spacing: -0.01em;
      color: var(--ink);
    }
    dd {
      margin-top: 0.375rem;
    }
    @media (min-width: 40rem) {
      dl {
        grid-template-columns: 1fr 1fr;
      }
    }
  `,
})
export class Approach {
  protected readonly approach = APPROACH;
}
