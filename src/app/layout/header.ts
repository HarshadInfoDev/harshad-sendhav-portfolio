import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NAV, PROFILE } from '../data/profile';
import { ThemeService } from '../core/theme';
import { Icon } from '../ui/icon';

@Component({
  selector: 'app-header',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'banner', '(document:keydown.escape)': 'close(true)' },
  template: `
    <div class="wrap bar">
      <a class="brand" href="#top" (click)="close()">{{ profile.name }}</a>

      <nav id="site-nav" aria-label="Main" [class.open]="open()">
        @for (item of nav; track item.id) {
          <a
            [href]="'#' + item.id"
            [attr.aria-current]="active() === item.id ? 'true' : null"
            (click)="close()"
            >{{ item.label }}</a
          >
        }
      </nav>

      <div class="actions">
        <button
          type="button"
          class="icon-btn theme"
          (click)="theme.toggle()"
          aria-label="Switch between light and dark theme"
        >
          <app-icon class="when-light" name="moon" />
          <app-icon class="when-dark" name="sun" />
        </button>
        <a class="btn small" [href]="profile.cv" [attr.download]="profile.cvFileName">
          <app-icon name="download" /><span>Download CV</span>
        </a>
        <button
          type="button"
          class="icon-btn toggle"
          (click)="open.set(!open())"
          [attr.aria-expanded]="open()"
          aria-controls="site-nav"
          [attr.aria-label]="open() ? 'Close menu' : 'Open menu'"
        >
          <app-icon [name]="open() ? 'close' : 'menu'" />
        </button>
      </div>
    </div>
  `,
  styleUrl: './header.scss',
})
export class Header {
  protected readonly nav = NAV;
  protected readonly profile = PROFILE;
  protected readonly theme = inject(ThemeService);
  protected readonly open = signal(false);
  protected readonly active = signal('');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const id = (entry.target as HTMLElement).id;
            if (entry.isIntersecting) this.active.set(id === 'top' ? '' : id);
          }
        },
        { rootMargin: '-35% 0px -60% 0px' },
      );
      for (const id of ['top', ...NAV.map((n) => n.id)]) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
      destroy.onDestroy(() => observer.disconnect());
    });
  }

  protected close(returnFocus = false): void {
    if (!this.open()) return;
    this.open.set(false);
    if (returnFocus) this.host.nativeElement.querySelector<HTMLElement>('.toggle')?.focus();
  }
}
