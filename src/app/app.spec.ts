import { TestBed } from '@angular/core/testing';
import { ThemeService } from './core/theme';
import { EXPERIENCE, NAV, PROFILE, PROJECTS, SKILLS } from './data/profile';
import { StackTrace } from './sections/stack-trace';

describe('content', () => {
  const all = JSON.stringify([PROFILE, SKILLS, EXPERIENCE, PROJECTS]);

  it('keeps India AR and Global AR as separate projects', () => {
    expect(EXPERIENCE[0].projects.map((p) => p.stack.at(-1))).toEqual(['MySQL', 'PostgreSQL']);
    expect(PROJECTS.filter((p) => p.name.endsWith('Accounts Receivable'))).toHaveLength(2);
  });

  it('has no placeholders or excluded technologies', () => {
    expect(all).not.toMatch(/lorem|TODO|python|\bRAG\b|power bi|tableau|diamond|SBS/i);
  });

  it('has unique navigation targets', () => {
    expect(new Set(NAV.map((n) => n.id)).size).toBe(NAV.length);
  });
});

describe('ThemeService', () => {
  it('switches and remembers the theme', () => {
    document.documentElement.dataset['theme'] = 'light';
    TestBed.inject(ThemeService).toggle();
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });
});

describe('StackTrace', () => {
  it('shows the layer the visitor picks', async () => {
    window.matchMedia = (() => ({ matches: true })) as unknown as typeof window.matchMedia;
    const fixture = TestBed.createComponent(StackTrace);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelectorAll('button')[2].click();
    await fixture.whenStable();
    expect(el.querySelector('.detail')?.textContent).toContain('Stored procedures');
  });
});
