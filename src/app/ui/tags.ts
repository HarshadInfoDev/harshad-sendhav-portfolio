import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-tags',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul [attr.aria-label]="label()">
      @for (item of items(); track item) {
        <li>{{ item }}</li>
      }
    </ul>
  `,
  styles: `
    ul {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
    }
    li {
      padding: 0.1875rem 0.625rem;
      border-radius: 0.3125rem;
      background: var(--tag);
      color: var(--ink-2);
      font-size: 0.875rem;
      font-weight: 500;
    }
  `,
})
export class Tags {
  readonly items = input.required<readonly string[]>();
  readonly label = input('Technologies');
}
