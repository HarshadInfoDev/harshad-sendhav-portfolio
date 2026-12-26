import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SKILLS } from '../data/profile';
import { Icon } from '../ui/icon';
import { Loom } from './loom';

@Component({
  selector: 'app-skills',
  imports: [Icon, Loom],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="skills" data-scene="page" class="section solid" aria-labelledby="skills-h">
      <div class="wrap">
        <h2 id="skills-h">
          <span class="ln">Skills, woven</span>&ngsp;<span class="ln">through real work</span>
        </h2>
        <p class="lede intro">
          Each knot is a technology I used in that project. Pick a technology or a project to follow
          its thread.
        </p>
        <app-loom />
        <h3 class="all">The full list</h3>
        <dl>
          @for (group of skills; track group.title) {
            <div>
              <dt><app-icon [name]="group.icon" />{{ group.title }}</dt>
              <dd>
                <p class="items">{{ group.items.join(', ') }}</p>
                <p>{{ group.note }}</p>
              </dd>
            </div>
          }
        </dl>
      </div>
    </section>
  `,
  styles: `
    h2 {
      max-width: 9em;
    }
    .intro {
      max-width: 34rem;
      margin-block: 1.75rem 2.5rem;
    }
    .all {
      margin-top: clamp(4rem, 8vw, 7rem);
    }
    dl {
      margin-top: 1.5rem;
    }
    dl > div {
      display: grid;
      gap: 0.5rem 2rem;
      padding-block: 1.375rem;
      border-top: 1px solid var(--line);
    }
    dt {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-weight: 650;
      font-size: 1.25rem;
      color: var(--ink);
    }
    dt app-icon {
      font-size: 1.375rem;
      color: var(--light);
    }
    .items {
      font-size: 1.25rem;
      line-height: 1.4;
      color: var(--ink);
      text-wrap: pretty;
    }
    @media (min-width: 60rem) {
      dl > div {
        grid-template-columns: 20rem 1fr;
      }
    }
  `,
})
export class Skills {
  protected readonly skills = SKILLS;
}
