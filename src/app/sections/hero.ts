import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FACTS, PROFILE } from '../data/profile';
import { Icon } from '../ui/icon';
import { StackTrace } from './stack-trace';

@Component({
  selector: 'app-hero',
  imports: [Icon, StackTrace],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap grid">
      <div class="copy">
        <p class="status">{{ profile.status }}</p>
        <h1>
          <span>{{ first }}</span> <span>{{ last }}</span>
        </h1>
        <p class="role">{{ profile.role }}</p>
        <p class="stack">{{ stack }}</p>
        <p class="intro">{{ profile.intro }}</p>
        <div class="cta">
          <a class="btn" [href]="profile.cv" [attr.download]="profile.cvFileName"
            ><app-icon name="download" />Download CV</a
          >
          <a class="btn ghost" href="#contact">Contact me</a>
          <span class="links">
            <a [href]="profile.linkedin" target="_blank" rel="me noopener">LinkedIn</a>
            <a [href]="profile.github" target="_blank" rel="me noopener">GitHub</a>
          </span>
        </div>
      </div>
      <app-stack-trace />
    </div>
    <div class="wrap">
      <dl class="facts">
        @for (fact of facts; track fact.label) {
          <div>
            <dt>{{ fact.label }}</dt>
            <dd>{{ fact.value }}</dd>
          </div>
        }
      </dl>
    </div>
  `,
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly profile = PROFILE;
  protected readonly first = PROFILE.name.split(' ')[0];
  protected readonly last = PROFILE.name.split(' ')[1];
  protected readonly facts = FACTS;
  protected readonly stack = PROFILE.stack.join(', ');
}
