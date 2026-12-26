import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ABOUT, FACTS } from '../data/profile';

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="about" data-scene="night" aria-labelledby="about-h">
      <div class="wrap grid">
        <div class="figure">
          <div class="slot" data-slot="about">
            <img
              src="portrait/about-poster.webp"
              loading="lazy"
              width="960"
              height="1200"
              alt="Harshad in a linen shirt and sunglasses, turned to the side so the depth of the blocks shows"
            />
          </div>
        </div>
        <div class="text">
          <div class="beat">
            <h2 id="about-h"><span class="ln">About me</span></h2>
            <p class="lead">{{ about.lead }}</p>
            <dl>
              @for (fact of facts; track fact.label) {
                <div>
                  <dt>{{ fact.label }}</dt>
                  <dd>{{ fact.value }}</dd>
                </div>
              }
            </dl>
          </div>
          @for (beat of about.beats; track beat.title) {
            <div class="beat">
              <h3>{{ beat.title }}</h3>
              <p class="lede">{{ beat.text }}</p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    /* No z-index on the section: the 3D canvas lies between its backdrop and its text. */
    .text {
      position: relative;
      z-index: 2;
    }
    .slot {
      width: min(100%, 24rem);
      aspect-ratio: 4 / 4.9;
      margin-inline: auto;
    }
    .beat {
      padding-block: 1.5rem;
    }
    .lead {
      margin-top: 1.5rem;
      font-size: clamp(1.75rem, 3vw, 3rem);
      line-height: 1.08;
      letter-spacing: -0.028em;
      font-weight: 650;
      color: var(--ink);
      text-wrap: balance;
    }
    dl {
      display: grid;
      gap: 1rem 2.5rem;
      margin-top: 2rem;
    }
    dt {
      font-size: 1rem;
    }
    dd {
      font-weight: 650;
      font-size: 1.1875rem;
      line-height: 1.3;
      color: var(--ink);
    }
    h3 {
      margin-bottom: 0.75rem;
    }
    @media (min-width: 60rem) {
      .grid {
        display: grid;
        grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
        gap: clamp(2rem, 6vw, 7rem);
      }
      .figure {
        position: sticky;
        top: 0;
        height: 100svh;
        display: grid;
        align-items: end;
      }
      .slot {
        width: 100%;
        height: 88svh;
        aspect-ratio: auto;
      }
      .beat {
        min-height: 72svh;
        display: grid;
        align-content: center;
        padding-block: 0;
      }
      .beat:first-child {
        min-height: 100svh;
      }
      .beat .lede {
        max-width: 38rem;
      }
      dl {
        grid-template-columns: auto auto;
        justify-content: start;
      }
      dl > :nth-child(3) {
        grid-column: 1 / -1;
      }
    }
  `,
})
export class About {
  protected readonly about = ABOUT;
  protected readonly facts = FACTS;
}
