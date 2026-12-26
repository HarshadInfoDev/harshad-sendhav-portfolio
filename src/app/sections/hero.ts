import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE } from '../data/profile';
import { Icon } from '../ui/icon';

@Component({
  selector: 'app-hero',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>
      <span class="first">{{ first }}</span> <span class="last">{{ last }}</span>
    </h1>
    <div class="slot" data-slot="hero">
      <img
        src="portrait/hero-poster.webp"
        loading="lazy"
        width="960"
        height="1200"
        alt="Harshad Sendhav in a navy blazer and white shirt, built from small 3D blocks"
      />
    </div>
    <div class="who">
      <p class="role">{{ profile.role }}</p>
      <p>{{ profile.intro }}</p>
    </div>
    <div class="act">
      <p class="status">{{ profile.status }}</p>
      <p class="stack">{{ stack }}</p>
      <div class="cta">
        <a class="btn" [href]="profile.cv" [attr.download]="profile.cvFileName"
          ><app-icon name="download" />Download CV</a
        >
        <a class="btn ghost" href="#contact">Contact me</a>
      </div>
      <p class="links">
        <a [href]="profile.linkedin" target="_blank" rel="me noopener">LinkedIn</a>
        <a [href]="profile.github" target="_blank" rel="me noopener">GitHub</a>
      </p>
    </div>
  `,
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly profile = PROFILE;
  protected readonly first = PROFILE.name.split(' ')[0];
  protected readonly last = PROFILE.name.split(' ')[1];
  protected readonly stack = PROFILE.stack.join(', ');
}
