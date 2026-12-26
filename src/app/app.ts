import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { startLanding } from './core/landing';
import { startScenes } from './core/scenes';
import { Header } from './layout/header';
import { About } from './sections/about';
import { Approach } from './sections/approach';
import { Contact } from './sections/contact';
import { Experience } from './sections/experience';
import { Hero } from './sections/hero';
import { Projects } from './sections/projects';
import { Skills } from './sections/skills';
import { Stack } from './sections/stack';
import { Stage } from './stage/stage';

/**
 * The page is prerendered. Static sections never hydrate, so their code is never downloaded.
 * Interactive ones hydrate when they scroll into view.
 */
@Component({
  selector: 'app-root',
  imports: [Header, Stage, Hero, About, Stack, Skills, Experience, Projects, Approach, Contact],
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
        <app-stack />
      }
      @defer (hydrate on viewport) {
        <app-skills />
      }
      @defer (hydrate never) {
        <app-experience />
      }
      @defer (hydrate on viewport) {
        <app-projects />
      }
      @defer (hydrate never) {
        <app-approach />
      }
      @defer (hydrate on viewport) {
        <app-contact />
      }
    </main>
    <app-stage />
    <footer>
      <div class="wrap">
        <p>© {{ year }} Harshad Sendhav, Ahmedabad, India</p>
        <p><a href="#top">Back to top</a></p>
      </div>
    </footer>
  `,
  styles: `
    main:focus {
      outline: none;
    }
    footer {
      position: relative;
      z-index: 2;
      background: var(--stage-2);
    }
    footer .wrap {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.25rem 2rem;
      padding-block: 1.25rem;
      font-size: 1rem;
    }
    footer a {
      display: inline-block;
      padding-block: 0.375rem;
      color: var(--ink);
    }
  `,
})
export class App {
  protected readonly year = new Date().getFullYear();

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      destroy.onDestroy(startLanding());
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (calm) return;
      const leave = startScenes();
      let stop: (() => void) | undefined;
      const load = () => import('./core/motion').then((m) => (stop = m.startMotion()));
      if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2500 });
      else setTimeout(load, 600);
      destroy.onDestroy(() => {
        leave();
        stop?.();
      });
    });
  }
}
