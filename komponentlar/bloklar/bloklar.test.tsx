import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TILLAR } from '@/lib/til';
import { kontent } from '@/content';
import { Sarlavha } from './Sarlavha';
import { Muammo } from './Muammo';
import { Komissiya } from './Komissiya';

// `next/image` jsdom da haqiqiy optimizatsiyani talab qiladi.
vi.mock('next/image', () => ({
  default: (p: Record<string, unknown>) => (
    // eslint-disable-next-line
    <img src={String(p.src)} alt={String(p.alt)} />
  ),
}));

describe('Sarlavha bloki', () => {
  it.each(TILLAR)('%s: sarlavha, tugma va uchta kartochka', (lang) => {
    const t = kontent(lang).sarlavha;
    render(<Sarlavha lang={lang} />);

    expect(
      screen.getByRole('heading', { level: 1, name: t.sarlavha }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: t.tugma })).toHaveAttribute(
      'href',
      '#demo',
    );
    // Uchtala kartochka ham chiqishi kerak: ular birinchi ekranda
    // "kim uchun / nima beradi" savoliga javob beradi.
    for (const k of t.kartochkalar) {
      expect(screen.getByText(k.qiymat)).toBeInTheDocument();
    }
  });
});

describe('Muammo bloki', () => {
  it.each(TILLAR)('%s: ikki ustunning hamma bandi chiqadi', (lang) => {
    const t = kontent(lang).muammo;
    render(<Muammo lang={lang} />);

    // Bandlarni `.slice()` bilan qisqartirib qo'yish oson va ko'zga
    // tashlanmaydi — shuning uchun soni tekshiriladi.
    expect(screen.getAllByRole('listitem')).toHaveLength(
      t.hozir.bandlar.length + t.yechim.bandlar.length,
    );
  });
});

describe('Komissiya bloki', () => {
  it.each(TILLAR)('%s: farq formulasi ko’rinadi', (lang) => {
    const t = kontent(lang).komissiya;
    render(<Komissiya lang={lang} />);
    expect(screen.getByText(t.formula)).toBeInTheDocument();
  });
});
