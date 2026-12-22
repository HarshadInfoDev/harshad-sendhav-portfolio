import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ENTERPRISE_PROJECTS, PUBLIC_PROJECTS } from '../data/profile';
import { Icon } from '../ui/icon';
import { Tags } from '../ui/tags';

@Component({
  selector: 'app-projects',
  imports: [Icon, Tags],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="projects" class="section tint" aria-labelledby="proj-h">
      <div class="wrap">
        <h2 id="proj-h">Featured projects</h2>

        <div class="enterprise">
          @for (p of enterprise; track p.name) {
            <article>
              <ol class="flow" aria-label="Workflow">
                @for (s of p.flow; track s) {
                  <li>{{ s }}</li>
                }
              </ol>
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
          Employer projects are described in general terms. Their code, screens and customer data
          stay private.
        </p>

        @for (p of open; track p.name) {
          <article class="open">
            @if (p.image; as img) {
              <picture>
                <source
                  type="image/avif"
                  [attr.srcset]="srcset(img.file, 'avif')"
                  [attr.sizes]="sizes"
                />
                <img
                  [src]="'images/' + img.file + '-1000.webp'"
                  [attr.srcset]="srcset(img.file, 'webp')"
                  [attr.sizes]="sizes"
                  [alt]="img.alt"
                  [attr.width]="img.width"
                  [attr.height]="img.height"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            }
            <div>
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
              <p class="links">
                @if (p.live) {
                  <a [href]="p.live" target="_blank" rel="noopener"
                    >View live site<app-icon name="external" /><span class="sr"
                      >of {{ p.name }}, opens in a new tab</span
                    ></a
                  >
                }
                @if (p.repo) {
                  <a [href]="p.repo" target="_blank" rel="noopener"
                    >View code on GitHub<app-icon name="external" /><span class="sr"
                      >for {{ p.name }}, opens in a new tab</span
                    ></a
                  >
                }
              </p>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styleUrl: './projects.scss',
})
export class Projects {
  protected readonly enterprise = ENTERPRISE_PROJECTS;
  protected readonly open = PUBLIC_PROJECTS;
  protected readonly sizes = '(min-width: 64rem) 36rem, 94vw';
  protected srcset(file: string, type: string): string {
    return [600, 1000].map((w) => `images/${file}-${w}.${type} ${w}w`).join(', ');
  }
}
