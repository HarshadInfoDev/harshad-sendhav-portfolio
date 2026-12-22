import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SKILLS } from '../data/profile';
import { Icon } from '../ui/icon';
import { Tags } from '../ui/tags';

@Component({
  selector: 'app-skills',
  imports: [Icon, Tags],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="skills" class="section tint" aria-labelledby="skills-h">
      <div class="wrap">
        <h2 id="skills-h">Technical skills</h2>
        <div class="cards">
          @for (group of skills; track group.title) {
            <article>
              <app-icon [name]="group.icon" />
              <h3>{{ group.title }}</h3>
              <p>{{ group.note }}</p>
              <app-tags [items]="group.items" [label]="group.title" />
            </article>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .cards {
      display: grid;
      gap: 1rem;
      margin-top: 2.5rem;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    }
    article {
      display: flex;
      flex-direction: column;
      padding: 1.5rem;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 0.75rem;
    }
    article > app-icon {
      width: 1.75rem;
      height: 1.75rem;
      color: var(--accent);
    }
    h3 {
      margin-top: 1rem;
    }
    p {
      margin: 0.375rem 0 1.25rem;
      font-size: 1rem;
    }
    app-tags {
      margin-top: auto;
    }
  `,
})
export class Skills {
  protected readonly skills = SKILLS;
}
