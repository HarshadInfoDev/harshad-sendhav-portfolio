import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ABOUT } from '../data/profile';

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="about" class="section" aria-labelledby="about-h">
      <div class="wrap split">
        <h2 id="about-h">About me</h2>
        <div>
          <p class="lead">{{ about.lead }}</p>
          @for (p of about.paragraphs; track $index) {
            <p>{{ p }}</p>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    p + p {
      margin-top: 1rem;
    }
    p {
      max-width: 42rem;
    }
    .lead {
      margin-bottom: 1.5rem;
      font-size: clamp(1.375rem, 2.6vw, 1.875rem);
      line-height: 1.3;
      letter-spacing: -0.02em;
      font-weight: 600;
      color: var(--ink);
      text-wrap: balance;
    }
  `,
})
export class About {
  protected readonly about = ABOUT;
}
