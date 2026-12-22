import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EDUCATION } from '../data/profile';

@Component({
  selector: 'app-education',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="education" class="section" aria-labelledby="edu-h">
      <div class="wrap split">
        <h2 id="edu-h">Education</h2>
        <ul>
          @for (e of education; track e.degree) {
            <li>
              <h3>{{ e.degree }}</h3>
              <p>{{ e.school }}</p>
              <p class="when">{{ e.period }}</p>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    li {
      padding-block: 1.5rem;
      border-bottom: 1px solid var(--line);
    }
    li:first-child {
      padding-top: 0;
    }
    li:last-child {
      border: 0;
      padding-bottom: 0;
    }
    p {
      margin-top: 0.25rem;
    }
    .when {
      color: var(--ink);
      font-weight: 600;
    }
  `,
})
export class Education {
  protected readonly education = EDUCATION;
}
