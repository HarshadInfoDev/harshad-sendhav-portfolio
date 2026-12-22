import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EXPERIENCE } from '../data/profile';
import { Tags } from '../ui/tags';

@Component({
  selector: 'app-experience',
  imports: [Tags],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="experience" class="section" aria-labelledby="exp-h">
      <div class="wrap">
        <h2 id="exp-h">Professional experience</h2>
        <ol class="timeline">
          @for (role of roles; track role.company) {
            <li>
              <div class="when">
                <p>{{ role.start }} – {{ role.end }}</p>
              </div>
              <div class="what">
                <h3>{{ role.title }}</h3>
                <p class="company">{{ role.company }}</p>
                <p class="summary">{{ role.summary }}</p>
                <div class="projects" [class.pair]="role.projects.length > 1">
                  @for (project of role.projects; track project.name) {
                    <article>
                      <h4>{{ project.name }}</h4>
                      <app-tags [items]="project.stack" />
                      <ul class="bullets">
                        @for (point of project.points; track $index) {
                          <li>{{ point }}</li>
                        }
                      </ul>
                    </article>
                  }
                </div>
                @if (role.groups.length) {
                  <div class="groups">
                    @for (group of role.groups; track group.name) {
                      <div>
                        <h4>{{ group.name }}</h4>
                        <ul class="bullets">
                          @for (point of group.points; track $index) {
                            <li>{{ point }}</li>
                          }
                        </ul>
                      </div>
                    }
                  </div>
                }
              </div>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
  styleUrl: './experience.scss',
})
export class Experience {
  protected readonly roles = EXPERIENCE;
}
