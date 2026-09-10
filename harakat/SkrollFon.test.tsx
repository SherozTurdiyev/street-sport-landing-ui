import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SkrollFon } from './SkrollFon';

describe('SkrollFon', () => {
  it('bolalarini header ichida chizadi', () => {
    render(
      <SkrollFon>
        <span>StreetSport</span>
      </SkrollFon>,
    );
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText('StreetSport')).toBeInTheDocument();
  });

  it('sahifa yuqorisida fon shaffof', () => {
    render(
      <SkrollFon>
        <span>StreetSport</span>
      </SkrollFon>,
    );
    // Sarlavhada maydon surati bor — panel uni bekitmasligi kerak.
    expect(screen.getByRole('banner')).toHaveClass('bg-transparent');
  });

  it('yopishqoq bo’lib qoladi', () => {
    render(
      <SkrollFon>
        <span>StreetSport</span>
      </SkrollFon>,
    );
    // Uzun sahifada demo tugmasi doim qo'l ostida turishi kerak.
    expect(screen.getByRole('banner')).toHaveClass('sticky');
  });
});
