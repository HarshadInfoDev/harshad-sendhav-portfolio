import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROJECTS } from '../data/profile';
import { Tags } from '../ui/tags';

@Component({
  selector: 'app-projects',
  imports: [Tags],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="projects" class="section tint" aria-labelledby="proj-h">
      <div class="wrap">
        <h2 id="proj-h">Featured projects</h2>
        <div class="cards">
          @for (p of projects; track p.name) {
            <article>
              @if (p.flow) {
                <ol class="flow" aria-label="Workflow">
                  @for (s of p.flow; track s) {
                    <li>{{ s }}</li>
                  }
                </ol>
              }
              <h3>{{ p.name }}</h3>
              <p class="kind">{{ p.kind }}</p>
              <p>{{ p.description }}</p>
              <h4>My contribution</h4>
              <p>{{ p.contribution }}</p>
              <h4>Key features</h4>
              <ul class="bullets">
                @for (f of p.features; track f) {
                  <li>{{ f }}</li>
                }
              </ul>
              <app-tags [items]="p.stack" />
            </article>
          }
        </div>
        <p class="note">
          These are employer projects, described in general terms. Their code, screens and customer
          data stay private.
        </p>
      </div>
    </section>
  `,
  styleUrl: './projects.scss',
})
export class Projects {
  protected readonly projects = PROJECTS;
}
