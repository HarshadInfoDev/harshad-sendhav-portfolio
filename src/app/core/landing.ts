const SIGNS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/**
 * Sees every trip to a section through: from the menu, from a button, and from a shared link such
 * as /#projects. Late fonts, previews and the measuring for the scroll motion can move the target or
 * interrupt the browser's own scroll, so the trip is checked until the page has settled. The next
 * touch, key or wheel hands the page back to the visitor.
 */
export function startLanding(): () => void {
  const root = document.documentElement;
  let release: () => void = () => undefined;

  const hold = (hash: string, gliding: boolean) => {
    release();
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    let last = scrollY;
    let looks = 0;
    // On a timer, not on animation frames: while the 3D starts, frames can stall for a second and a
    // smooth scroll with them. A trip that is not under way by the next look is made in one step.
    const land = () => {
      const moving = gliding && Math.abs(scrollY - last) > 1;
      last = scrollY;
      if (moving) return;
      const gap = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      if (Math.abs(target.getBoundingClientRect().top - gap) > 2)
        target.scrollIntoView({ behavior: 'instant' });
    };
    const sizes = new ResizeObserver(() => gliding || land());
    const timer = setInterval(() => (++looks > 24 ? free() : land()), 180);
    const free = () => {
      sizes.disconnect();
      clearInterval(timer);
      for (const sign of SIGNS) removeEventListener(sign, free);
    };
    release = free;
    sizes.observe(document.body);
    for (const sign of SIGNS) addEventListener(sign, free, { passive: true });
  };

  const click = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const hash = (event.target as Element).closest?.('a[href^="#"]')?.getAttribute('href');
    if (!hash || hash.length < 2) return;
    // <base href> drops the query from "#section", so on a tagged link (?utm_source=…) the browser
    // would reload the page. The full address keeps its own scroll, focus and history.
    if (location.search) {
      event.preventDefault();
      location.href = location.pathname + location.search + hash;
    }
    hold(hash, true);
  };
  document.addEventListener('click', click);
  if (location.hash.length > 1) hold(location.hash, false);

  return () => {
    release();
    document.removeEventListener('click', click);
  };
}
