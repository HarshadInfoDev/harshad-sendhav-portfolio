import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EDUCATION, EXPERIENCE } from '../data/profile';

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

/** "June 2022" as a count of months, or -1 for "Present" (the page fills in today). */
function months(date: string): number {
  const [month, year] = date.trim().split(' ');
  return year ? Number(year) * 12 + MONTHS.indexOf(month) : -1;
}

/**
 * Career and education on one thread. On wide screens a large date beside it winds back in time as
 * the visitor scrolls (core/motion.ts); each entry also states its own dates.
 */
@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="solid section" data-scene="page">
      <div class="wrap grid">
        <p class="clock" data-clock aria-hidden="true">
          <span class="month">Today</span><span class="year">Now</span>
        </p>
        <div class="line">
          <section id="experience" aria-labelledby="exp-h">
            <h2 id="exp-h"><span class="ln">Experience</span></h2>
            @for (role of roles; track role.company) {
              <article [attr.data-from]="role.from" [attr.data-to]="role.to">
                <p class="when">{{ role.start }} – {{ role.end }}</p>
                <h3>{{ role.title }}, {{ role.company }}</h3>
                <p class="lede">{{ role.summary }}</p>
                @for (item of role.entries; track item.name; let first = $first) {
                  <details [attr.open]="first ? '' : null">
                    <summary>
                      <h4>{{ item.name }}</h4>
                      @if (item.stack) {
                        <span class="stack">{{ item.stack }}</span>
                      }
                      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d="M4 12h16" />
                        <path class="v" d="M12 4v16" />
                      </svg>
                    </summary>
                    <ul class="bullets">
                      @for (point of item.points; track $index) {
                        <li>{{ point }}</li>
                      }
                    </ul>
                  </details>
                }
              </article>
            }
          </section>
          <section id="education" aria-labelledby="edu-h">
            <h2 id="edu-h"><span class="ln">Education</span></h2>
            @for (e of education; track e.degree) {
              <article [attr.data-from]="e.from" [attr.data-to]="e.to">
                <p class="when">{{ e.period }}</p>
                <h3>{{ e.degree }}</h3>
                <p class="lede">{{ e.school }}</p>
              </article>
            }
          </section>
        </div>
      </div>
    </div>
  `,
  styles: `
    .clock {
      display: none;
    }
    section + section {
      margin-top: clamp(4rem, 9vw, 8rem);
    }
    h2 {
      margin-bottom: clamp(2rem, 5vw, 4rem);
    }
    article + article {
      margin-top: clamp(3.5rem, 7vw, 6rem);
    }
    .when {
      margin-bottom: 0.5rem;
      font-weight: 650;
      color: var(--light);
    }
    h3 {
      text-wrap: balance;
    }
    .lede {
      margin-top: 0.75rem;
      max-width: 42rem;
    }
    details {
      border-top: 1px solid var(--line);
    }
    .lede + details {
      margin-top: 2rem;
    }
    details:last-child {
      border-bottom: 1px solid var(--line);
    }
    summary {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      gap: 0.125rem 1.5rem;
      min-height: 4.25rem;
      padding-block: 0.875rem;
      cursor: pointer;
      list-style: none;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    summary h4 {
      grid-area: 1 / 1;
    }
    .stack {
      grid-area: 2 / 1;
    }
    summary svg {
      grid-area: 1 / 2 / span 2;
      width: 1.5rem;
      fill: none;
      stroke: var(--ink);
      stroke-width: 2;
    }
    .v {
      transform-origin: center;
      transition: transform 0.25s var(--ease);
    }
    details[open] .v {
      transform: scaleY(0);
    }
    summary:hover h4 {
      text-decoration: underline;
      text-decoration-color: var(--light);
      text-underline-offset: 0.25em;
    }
    details .bullets {
      padding: 0.25rem 0 2rem;
      max-width: 48rem;
    }
    @media (min-width: 64rem) {
      .grid {
        display: grid;
        grid-template-columns: minmax(0, 5fr) minmax(0, 8fr);
        gap: clamp(2rem, 5vw, 6rem);
      }
      .clock {
        position: sticky;
        top: 0;
        display: grid;
        align-content: center;
        height: 100svh;
        color: var(--ink);
      }
      .month {
        font-size: clamp(1.5rem, 2.2vw, 2.25rem);
        font-weight: 600;
        letter-spacing: -0.02em;
        color: var(--light);
      }
      .year {
        margin-left: -0.04em;
        font-size: min(15vw, 17rem);
        font-stretch: 75%;
        font-weight: 800;
        line-height: 0.82;
        letter-spacing: -0.045em;
        font-variant-numeric: tabular-nums;
      }
      .line {
        position: relative;
        padding-left: clamp(2rem, 4vw, 4rem);
        padding-top: 22svh;
        padding-bottom: 12svh;
      }
      /* The thread that holds the years together, sewn as far as the visitor has read. */
      .line::before,
      .line::after {
        content: '';
        position: absolute;
        inset: 0 auto 0 0;
        width: 3px;
        background: repeating-linear-gradient(var(--line) 0 1.125rem, transparent 1.125rem 1.75rem);
      }
      .line::after {
        background: repeating-linear-gradient(var(--ink) 0 1.125rem, transparent 1.125rem 1.75rem);
        clip-path: inset(0 0 calc(100% - var(--sewn, 0) * 100%) 0);
      }
      summary {
        grid-template-columns: 1fr auto auto;
      }
      .stack {
        grid-area: 1 / 2;
        text-align: right;
      }
      summary svg {
        grid-area: 1 / 3;
      }
    }
  `,
})
export class Experience {
  protected readonly roles = EXPERIENCE.map((role) => ({
    ...role,
    from: months(role.start),
    to: months(role.end),
    entries: [
      ...role.projects.map((p) => ({ name: p.name, stack: p.stack.join(', '), points: p.points })),
      ...role.groups.map((g) => ({ name: g.name, stack: '', points: g.points })),
    ],
  }));
  protected readonly education = EDUCATION.map((e) => {
    const [from, to] = e.period.split('–');
    return { ...e, from: months(from), to: months(to) };
  });
}
