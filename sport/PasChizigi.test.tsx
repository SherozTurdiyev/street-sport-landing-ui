import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PasChizigi } from './PasChizigi';

describe('PasChizigi', () => {
  it('ekran o’quvchisidan yashiringan', () => {
    const { container } = render(<PasChizigi />);
    expect(container.querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('uzuq chiziq sifatida chiziladi', () => {
    const { container } = render(<PasChizigi />);
    const path = container.querySelector('path');
    expect(path).toHaveAttribute('stroke-dasharray');
  });

  it('bosishni to’smaydi', () => {
    // Chiziq qadamlar ro'yxati USTIDA turadi. `pointer-events-none`
    // bo'lmasa, ostidagi matnni belgilash imkonsiz bo'lardi.
    const { container } = render(<PasChizigi />);
    expect(container.querySelector('svg')).toHaveClass('pointer-events-none');
  });
});
