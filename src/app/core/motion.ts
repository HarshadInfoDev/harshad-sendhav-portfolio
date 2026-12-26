import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Scroll motion for the HTML layer. It loads after the first paint and only when the visitor
 * accepts motion; the page is complete without it. It only touches elements that Angular renders
 * once and never updates, so the two never fight over the same node.
 */
export function startMotion(): () => void {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const context = gsap.context(() => {
    // Reading progress, sewn along the header.
    gsap.to('.sewn', {
      '--read': 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });

    const media = gsap.matchMedia();
    media.add('(min-width: 64rem)', () => {
      // The name parts like a curtain and the portrait walks through.
      const hero = { trigger: 'app-hero', start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('app-hero .first', { xPercent: -46, ease: 'power1.in', scrollTrigger: hero });
      gsap.to('app-hero .last', { xPercent: 46, ease: 'power1.in', scrollTrigger: hero });

      // Headings open from narrow to wide: the typeface's own width axis, the site's measure of rank.
      for (const heading of gsap.utils.toArray<HTMLElement>('h2')) {
        gsap.fromTo(
          heading.querySelectorAll('.ln'),
          { fontStretch: '75%' },
          {
            fontStretch: '112%',
            ease: 'power2.out',
            stagger: 0.12,
            scrollTrigger: { trigger: heading, start: 'top 96%', end: 'top 42%', scrub: 0.3 },
          },
        );
      }

      // The previews lie back like a tray and come up to face the visitor.
      for (const demo of gsap.utils.toArray<HTMLElement>('[data-tilt] > *')) {
        gsap.fromTo(
          demo,
          { rotateX: 24, z: -90, transformOrigin: '50% 100%' },
          {
            rotateX: 0,
            z: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: demo.parentElement,
              start: 'top 98%',
              end: 'center 62%',
              scrub: 0.4,
            },
          },
        );
      }
      windBack();
    });
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return () => context.revert();
}

/** The large date beside the timeline: scrolling through a role moves from its end to its start. */
function windBack(): void {
  const clock = document.querySelector<HTMLElement>('[data-clock]');
  const line = clock?.nextElementSibling as HTMLElement | null;
  if (!clock || !line) return;
  const [month, year] = clock.children;
  const now = new Date();
  const today = now.getFullYear() * 12 + now.getMonth();
  const spans = [...line.querySelectorAll<HTMLElement>('[data-from]')].map((el) => ({
    el,
    from: Number(el.dataset['from']),
    to: Number(el.dataset['to']) < 0 ? today : Number(el.dataset['to']),
  }));
  let shown = -1;
  const show = () => {
    const middle = innerHeight / 2;
    let value = spans[0].to;
    for (const { el, from, to } of spans) {
      const box = el.getBoundingClientRect();
      if (box.top > middle) break;
      const read = Math.min(1, (middle - box.top) / box.height);
      value = Math.round(to + (from - to) * read);
    }
    if (value === shown) return;
    shown = value;
    month.textContent = MONTHS[value % 12];
    year.textContent = String(Math.floor(value / 12));
  };
  ScrollTrigger.create({
    trigger: line,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: show,
    onRefresh: show,
  });
  gsap.to(line, {
    '--sewn': 1,
    ease: 'none',
    scrollTrigger: { trigger: line, start: 'top 50%', end: 'bottom 50%', scrub: true },
  });
}
