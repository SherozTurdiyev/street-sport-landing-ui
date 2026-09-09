import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * `useReducedMotion` qiymatni MODUL darajasida bir marta o'qiydi
 * (`hasReducedMotionListener`) va keyin yangilamaydi — buni
 * kutubxonaning o'zi TODO bilan tan olgan. Shu sabab `matchMedia` ni
 * soxtalashtirish kech qoladi: birinchi render qiymatni qulflaydi.
 *
 * Brauzerda bu to'g'ri ishlaydi (u yerda `matchMedia` haqiqiy).
 * Testda esa hook ning O'ZI almashtiriladi va biz o'z kodimiz
 * shu qiymatga qanday javob berishini sinaymiz.
 */
const { kamaytirilgan } = vi.hoisted(() => ({
  kamaytirilgan: { joriy: false },
}));

vi.mock('motion/react', async (aslini) => {
  const asl = await aslini<typeof import('motion/react')>();
  return { ...asl, useReducedMotion: () => kamaytirilgan.joriy };
});

const { Chiquvchi } = await import('./Chiquvchi');

describe('Chiquvchi', () => {
  beforeEach(() => {
    kamaytirilgan.joriy = false;
  });

  it('bolalarini chizadi', () => {
    render(
      <Chiquvchi>
        <p>Stadion boshqaruvi</p>
      </Chiquvchi>,
    );
    expect(screen.getByText('Stadion boshqaruvi')).toBeInTheDocument();
  });

  it('noscript qoidasi topa oladigan belgi qo’yadi', () => {
    const { container } = render(<Chiquvchi>matn</Chiquvchi>);
    expect(container.querySelector('[data-chiquvchi]')).not.toBeNull();
  });

  it('sinflarni uzatadi', () => {
    const { container } = render(
      <Chiquvchi className="mt-12 rounded-karta">matn</Chiquvchi>,
    );
    expect(container.querySelector('[data-chiquvchi]')).toHaveClass(
      'mt-12',
      'rounded-karta',
    );
  });

  it('harakat kamaytirilganda siljish qo’llanmaydi', () => {
    kamaytirilgan.joriy = true;

    const { container } = render(<Chiquvchi>matn</Chiquvchi>);
    const el = container.querySelector('[data-chiquvchi]') as HTMLElement;

    // Harakat kamaytirilganda element darhol ko'rinadigan holatda
    // bo'lishi kerak — kutib turmasligi kerak.
    expect(el.style.opacity).not.toBe('0');
    expect(el.style.transform).toBe('');
    // Bolasi ham joyida qoladi.
    expect(el).toHaveTextContent('matn');
  });

  it('harakat kamaytirilmaganda yashirin holatdan boshlanadi', () => {
    const { container } = render(<Chiquvchi>matn</Chiquvchi>);
    const el = container.querySelector('[data-chiquvchi]') as HTMLElement;

    // Bu boshlang'ich holat aynan `noscript` qoidasi bekor qiladigan
    // narsa (`app/layout.tsx`). U yo'qolsa, qoida ham keraksiz
    // bo'lib qoladi va ikkalasi birga o'zgarishi kerak.
    expect(el.style.opacity).toBe('0');
  });
});
