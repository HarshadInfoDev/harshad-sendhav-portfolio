import { DOCUMENT, Injectable, inject } from '@angular/core';

type Theme = 'light' | 'dark';

/**
 * Dark is the stage with the house lights down, light turns them up. The 3D scene follows.
 * The first theme is applied by the inline script in index.html, before paint.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);

  toggle(): void {
    const root = this.doc.documentElement;
    const next: Theme = root.dataset['theme'] === 'dark' ? 'light' : 'dark';
    root.dataset['theme'] = next;
    this.doc
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#b3231a' : '#e9ecef');
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be unavailable (private mode). The switch still works for this visit.
    }
  }
}
