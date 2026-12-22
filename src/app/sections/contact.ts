import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PROFILE } from '../data/profile';
import { Icon } from '../ui/icon';

@Component({
  selector: 'app-contact',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contact" class="section" aria-labelledby="con-h">
      <div class="wrap">
        <h2 id="con-h">Have an opportunity that matches my experience? Let’s connect.</h2>
        <p class="sub">
          I’m looking for senior full-stack, Angular and .NET roles. Email is the quickest way to
          reach me, and my phone number is on the CV.
        </p>
        <p class="mail">
          <a [href]="mailto">{{ profile.email }}</a>
          <button type="button" (click)="copy()">
            <app-icon [name]="state() === 'copied' ? 'check' : 'copy'" />{{ label() }}
          </button>
        </p>
        <div class="cta">
          <a class="btn light" [href]="mailto">Email me</a>
          <a class="btn outline" [href]="profile.cv" [attr.download]="profile.cvFileName"
            ><app-icon name="download" />Download CV</a
          >
          <a class="btn outline" [href]="profile.linkedin" target="_blank" rel="me noopener"
            >LinkedIn</a
          >
          <a class="btn outline" [href]="profile.github" target="_blank" rel="me noopener"
            >GitHub</a
          >
        </div>
        <span class="sr" role="status">{{
          state() === 'copied' ? 'Email address copied' : ''
        }}</span>
      </div>
    </section>
  `,
  styleUrl: './contact.scss',
})
export class Contact {
  protected readonly profile = PROFILE;
  protected readonly mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent('Opportunity for Harshad Sendhav')}`;
  protected readonly state = signal<'idle' | 'copied' | 'failed'>('idle');

  protected label(): string {
    return { idle: 'Copy address', copied: 'Copied', failed: 'Select the address to copy it' }[
      this.state()
    ];
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      this.state.set('copied');
    } catch {
      this.state.set('failed');
    }
    setTimeout(() => this.state.set('idle'), 3000);
  }
}
