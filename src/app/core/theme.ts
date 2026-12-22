import { DOCUMENT, Injectable, inject } from '@angular/core';

type Theme = 'light' | 'dark';

/** The first theme is applied by the inline script in index.html, before paint. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);

  toggle(): void {
    const root = this.doc.documentElement;
    const next: Theme = root.dataset['theme'] === 'dark' ? 'light' : 'dark';
    root.dataset['theme'] = next;
    this.doc
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#0c1a21' : '#f5f8f9');
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be unavailable (private mode). The switch still works for this visit.
    }
  }
}
