import { TestBed } from '@angular/core/testing';
import { ThemeService } from './core/theme';
import { EXPERIENCE, LOOM, NAV, PERSONAL, PROFILE, PROJECTS, SKILLS, WORKS } from './data/profile';
import { Loom } from './sections/loom';
import { FULL, LAYERS, LITE, STRIDE, slabs } from './stage/formations';

describe('content', () => {
  const all = JSON.stringify([PROFILE, SKILLS, EXPERIENCE, PROJECTS, PERSONAL, LOOM]);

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

// jsdom has no observers; the components only need them to exist.
class Observer {
  observe() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= Observer as unknown as typeof ResizeObserver;
window.matchMedia ??= (() => ({ matches: true })) as unknown as typeof window.matchMedia;

describe('ThemeService', () => {
  it('switches and remembers the theme', () => {
    document.documentElement.dataset['theme'] = 'light';
    TestBed.inject(ThemeService).toggle();
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });
});

describe('loom', () => {
  it('only links technologies to works that exist, each once', () => {
    const ids = WORKS.map((w) => w.id);
    for (const row of LOOM) {
      expect(new Set(row.works).size).toBe(row.works.length);
      expect(ids).toEqual(expect.arrayContaining(row.works));
    }
  });

  it('shows where the picked technology was used', async () => {
    const fixture = TestBed.createComponent(Loom);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    [...el.querySelectorAll('tbody button')]
      .find((b) => b.textContent?.includes('MySQL'))!
      .dispatchEvent(new Event('click'));
    await fixture.whenStable();
    expect(el.querySelector('.note')?.textContent).toContain('India Accounts Receivable');
    expect(el.querySelectorAll('.knot.on')).toHaveLength(1);
  });
});

describe('3D formations', () => {
  it('use the same number of blocks in every scene', () => {
    for (const g of [FULL, LITE]) expect(g.cols * g.rows).toBe(LAYERS * g.side * g.side);
  });

  it('give every block one place in the stack', () => {
    const { base, layer } = slabs(LITE);
    const places = new Set<string>();
    for (let i = 0; i < layer.length; i++)
      places.add([0, 1, 2].map((k) => base[i * STRIDE + k].toFixed(2)).join());
    expect(places.size).toBe(LITE.cols * LITE.rows);
    expect([0, 1, 2, 3, 4].map((l) => layer.filter((x) => x === l).length)).toEqual(
      Array(5).fill(LITE.side ** 2),
    );
  });
});
