import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { kamaytirilgan } = vi.hoisted(() => ({
  kamaytirilgan: { joriy: false },
}));

vi.mock('motion/react', async (aslini) => {
  const asl = await aslini<typeof import('motion/react')>();
  return { ...asl, useReducedMotion: () => kamaytirilgan.joriy };
});

const { Sanagich } = await import('./Sanagich');

describe('Sanagich', () => {
  beforeEach(() => {
    kamaytirilgan.joriy = false;
  });

  /*
   * Eng muhim test. Animatsiya ishlamasa ham (jsdom da
   * IntersectionObserver jim), yakuniy raqam MATN sifatida
   * turishi shart — qidiruv tizimi va JS siz foydalanuvchi uchun.
   */
  it('animatsiyasiz ham yakuniy raqamni matn sifatida beradi', () => {
    render(<Sanagich son={50000} matn="50 000" />);
    expect(screen.getByText('50 000')).toBeInTheDocument();
  });

  it('harakat kamaytirilganda ham raqam joyida', () => {
    kamaytirilgan.joriy = true;
    render(<Sanagich son={50000} matn="50 000" />);
    expect(screen.getByText('50 000')).toBeInTheDocument();
  });

  it('sinflarni uzatadi', () => {
    const { container } = render(
      <Sanagich son={50000} matn="50 000" className="text-6xl" />,
    );
    expect(container.firstElementChild).toHaveClass('text-6xl');
  });

  it('testId ni uzatadi', () => {
    render(<Sanagich son={50000} matn="50 000" testId="asosiy-narx" />);
    expect(screen.getByTestId('asosiy-narx')).toHaveTextContent('50 000');
  });

  it('matn formati content dan keladi, komponent o’zi hisoblamaydi', () => {
    // `son` va `matn` ATAYLAB ajratilgan: formatlash `content/uz.ts`
    // da turadi va komponent unga tegmaydi.
    render(<Sanagich son={1000000} matn="1 mln" />);
    expect(screen.getByText('1 mln')).toBeInTheDocument();
  });
});
