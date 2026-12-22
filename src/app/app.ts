import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Header } from './layout/header';
import { About } from './sections/about';
import { Approach } from './sections/approach';
import { Contact } from './sections/contact';
import { Education } from './sections/education';
import { Experience } from './sections/experience';
import { Hero } from './sections/hero';
import { Projects } from './sections/projects';
import { Skills } from './sections/skills';

/**
 * The page is prerendered. Static sections never hydrate, so their code is
 * never downloaded; the contact section hydrates when it scrolls into view.
 */
@Component({
  selector: 'app-root',
  imports: [Header, Hero, About, Skills, Experience, Projects, Education, Approach, Contact],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip" href="#main">Skip to content</a>
    <app-header />
    <main id="main" tabindex="-1">
      <app-hero id="top" />
      @defer (hydrate never) {
        <app-about />
      }
      @defer (hydrate never) {
        <app-skills />
      }
      @defer (hydrate never) {
        <app-experience />
      }
      @defer (hydrate never) {
        <app-projects />
      }
      @defer (hydrate never) {
        <app-education />
      }
      @defer (hydrate never) {
        <app-approach />
      }
      @defer (hydrate on viewport) {
        <app-contact />
      }
    </main>
    <footer class="wrap">
      <p>© {{ year }} Harshad Sendhav, Ahmedabad, India</p>
      <p><a href="#top">Back to top</a></p>
    </footer>
  `,
  styles: `
    app-hero {
      scroll-margin-top: 5rem;
    }
    main:focus {
      outline: none;
    }
    footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.5rem 2rem;
      padding-block: 1.5rem;
      font-size: 0.9375rem;
    }
    footer a {
      display: inline-block;
      padding-block: 0.25rem;
    }
  `,
})
export class App {
  protected readonly year = new Date().getFullYear();
}
