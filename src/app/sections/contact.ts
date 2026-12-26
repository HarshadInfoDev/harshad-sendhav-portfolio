import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PROFILE } from '../data/profile';
import { Icon } from '../ui/icon';

@Component({
  selector: 'app-contact',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contact" aria-labelledby="con-h">
      <div class="wrap grid">
        <div class="text">
          <h2 id="con-h">
            <span class="ln">Have an</span> <span class="ln">opportunity?</span>
            <span class="ln">Let’s connect.</span>
          </h2>
          <p class="lede">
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
            <a class="btn" [href]="mailto">Email me</a>
            <a class="btn ghost" [href]="profile.cv" [attr.download]="profile.cvFileName"
              ><app-icon name="download" />Download CV</a
            >
          </div>
          <p class="links">
            <a [href]="profile.linkedin" target="_blank" rel="me noopener">LinkedIn</a>
            <a [href]="profile.github" target="_blank" rel="me noopener">GitHub</a>
          </p>
          <span class="sr" role="status">{{
            state() === 'copied' ? 'Email address copied' : ''
          }}</span>
        </div>
        <div class="slot" data-slot="contact">
          <img
            src="portrait/contact-poster.webp"
            loading="lazy"
            width="960"
            height="1200"
            alt="Harshad in a black shirt, looking at the camera"
          />
        </div>
      </div>
    </section>
  `,
  styles: `
    section {
      position: relative;
      padding-top: clamp(5rem, 11vw, 10rem);
    }
    /* The house lights fade as the closing scene opens. */
    section::before {
      content: '';
      position: absolute;
      inset: 0 0 auto;
      height: 60svh;
      background: linear-gradient(var(--stage), transparent);
    }
    .text {
      position: relative;
      z-index: 2;
    }
    h2 {
      max-width: 7.5em;
    }
    .lede {
      max-width: 34rem;
      margin-top: 1.75rem;
    }
    .mail {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem 1.25rem;
      margin-top: 2.5rem;
    }
    .mail a {
      font-size: clamp(1.625rem, 3vw, 2.75rem);
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--ink);
      text-decoration-color: var(--light);
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-height: 2.75rem;
      padding: 0 0.75rem;
      border: 0;
      background: none;
      color: var(--ink);
      font-weight: 600;
      cursor: pointer;
    }
    button:hover {
      background: var(--stage-3);
    }
    .cta {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin-top: 1.75rem;
    }
    .links {
      display: flex;
      gap: 1.5rem;
      margin-top: 1rem;
    }
    .links a {
      padding-block: 0.625rem;
      font-weight: 600;
      color: var(--ink);
    }
    .slot {
      width: min(100%, 24rem);
      aspect-ratio: 4 / 4.5;
      margin: 1rem auto 0;
    }
    @media (min-width: 60rem) {
      .grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 1rem;
        align-items: end;
        min-height: 92svh;
      }
      .text {
        align-self: center;
        padding-bottom: 6rem;
        margin-right: -4rem;
      }
      .slot {
        width: 100%;
        height: min(92svh, 60vw);
        aspect-ratio: auto;
        margin: 0;
      }
    }
  `,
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
