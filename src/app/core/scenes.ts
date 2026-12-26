/**
 * Chapters of colour. The section under the middle of the screen names the scene, the scene names a
 * palette (styles.scss), and the page and the 3D lights fade to it together.
 */
export function startScenes(): () => void {
  const root = document.documentElement;
  const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const paint = () => {
    // The browser's own bars take the colour of the page.
    if (bar) bar.content = getComputedStyle(root).getPropertyValue('--bar').trim();
  };
  const observer = new IntersectionObserver(
    (entries) => {
      // A busy page delivers several moves at once. The last one is where the reader is.
      const entry = entries.filter((e) => e.isIntersecting).pop();
      if (!entry) return;
      root.dataset['scene'] = (entry.target as HTMLElement).dataset['scene'] ?? 'cover';
      paint();
    },
    { rootMargin: '-50% 0px -50% 0px' },
  );
  root.dataset['scene'] = 'cover';
  root.classList.add('scenes');
  for (const el of document.querySelectorAll('app-hero, main [data-scene]')) observer.observe(el);
  const theme = new MutationObserver(paint);
  theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  return () => {
    observer.disconnect();
    theme.disconnect();
    root.classList.remove('scenes');
    delete root.dataset['scene'];
  };
}
