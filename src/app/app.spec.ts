import { TestBed } from '@angular/core/testing';
import { ThemeService } from './core/theme';
import {
  ENTERPRISE_PROJECTS,
  EXPERIENCE,
  NAV,
  PROFILE,
  PUBLIC_PROJECTS,
  SKILLS,
} from './data/profile';
import { StackTrace } from './sections/stack-trace';

describe('content', () => {
  const all = JSON.stringify([PROFILE, SKILLS, EXPERIENCE, ENTERPRISE_PROJECTS, PUBLIC_PROJECTS]);

  it('keeps India AR and Global AR as separate projects', () => {
    expect(EXPERIENCE[0].projects.map((p) => p.stack.at(-1))).toEqual(['MySQL', 'PostgreSQL']);
    expect(ENTERPRISE_PROJECTS).toHaveLength(2);
  });

  it('has no placeholders or excluded technologies', () => {
    expect(all).not.toMatch(/lorem|TODO|python|\bRAG\b|power bi|tableau/i);
  });

  it('links only to https pages and never links employer projects', () => {
    for (const p of PUBLIC_PROJECTS)
      expect(p.repo).toMatch(/^https:\/\/github\.com\/HarshadInfoDev\//);
    for (const p of ENTERPRISE_PROJECTS) expect(p.repo ?? p.live).toBeUndefined();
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
