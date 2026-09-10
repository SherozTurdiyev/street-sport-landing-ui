import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Chiquvchi } from './Chiquvchi';

/*
 * `useHarakatKamaytirilgan` o'zimizniki va `matchMedia` ni HAR
 * komponentda effekt ichida o'qiydi. Shu sabab uni oddiy `spyOn`
 * bilan boshqarish yetarli — modulni almashtirish kerak emas.
 *
 * (`motion` ning o'z hooki bunday ishlamasdi: u qiymatni modul
 * darajasida bir marta o'qib qulflab qo'yardi.)
 */
function kamaytirilganHolat(yoqilgan: boolean): void {
  vi.spyOn(globalThis, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: yoqilgan && query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

describe('Chiquvchi', () => {
  afterEach(() => {
    vi.restoreAllMocks();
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
    kamaytirilganHolat(true);

    const { container } = render(<Chiquvchi>matn</Chiquvchi>);
    const el = container.querySelector('[data-chiquvchi]') as HTMLElement;

    // Harakat kamaytirilganda element darhol ko'rinadigan holatda
    // bo'lishi kerak — kutib turmasligi kerak.
    expect(el.style.opacity).not.toBe('0');
    expect(el.style.transform).toBe('');
    expect(el).toHaveTextContent('matn');
  });

  it('harakat kamaytirilmaganda yashirin holatdan boshlanadi', () => {
    kamaytirilganHolat(false);

    const { container } = render(<Chiquvchi>matn</Chiquvchi>);
    const el = container.querySelector('[data-chiquvchi]') as HTMLElement;

    // Bu boshlang'ich holat aynan `noscript` qoidasi bekor qiladigan
    // narsa (`app/layout.tsx`). U yo'qolsa, qoida ham keraksiz
    // bo'lib qoladi va ikkalasi birga o'zgarishi kerak.
    expect(el.style.opacity).toBe('0');
  });
});
