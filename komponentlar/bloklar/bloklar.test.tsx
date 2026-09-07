import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TILLAR } from '@/lib/til';
import { kontent } from '@/content';
import { Sarlavha } from './Sarlavha';
import { Muammo } from './Muammo';
import { Komissiya } from './Komissiya';
import { Imkoniyatlar } from './Imkoniyatlar';
import { Rollar } from './Rollar';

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

describe('Imkoniyatlar bloki', () => {
  it.each(TILLAR)('%s: oltita kartochka va har birida surat', (lang) => {
    const t = kontent(lang).imkoniyatlar;
    render(<Imkoniyatlar lang={lang} />);

    for (const k of t.kartochkalar) {
      expect(
        screen.getByRole('heading', { level: 3, name: k.sarlavha }),
      ).toBeInTheDocument();
    }
    // Har bir kartochkada bitta surat. `alt` bo'sh qolsa ekran
    // o'quvchi "rasm" deb o'qiydi va foydalanuvchi nima borligini
    // bilmaydi.
    const suratlar = screen.getAllByRole('img');
    expect(suratlar).toHaveLength(6);
    for (const s of suratlar) {
      expect(s).toHaveAccessibleName();
    }
  });
});

describe('Rollar bloki', () => {
  it.each(TILLAR)("%s: to'rt rol va qamrovi", (lang) => {
    const t = kontent(lang).rollar;
    render(<Rollar lang={lang} />);

    expect(t.rollar).toHaveLength(4);
    for (const r of t.rollar) {
      expect(screen.getByText(r.nom)).toBeInTheDocument();
      expect(screen.getByText(r.qamrov)).toBeInTheDocument();
    }
  });

  it.each(TILLAR)('%s: "qila olmaydi" cheklovi ko’rsatiladi', (lang) => {
    // Sotuvda eng ko'p so'raladigan savol — "administrator narxni
    // o'zgartira oladimi?". Javob ko'rinib turishi kerak.
    const t = kontent(lang).rollar;
    render(<Rollar lang={lang} />);

    const cheklovli = t.rollar.filter((r) => r.qilaOlmaydi !== undefined);
    expect(cheklovli.length).toBeGreaterThan(0);
    for (const r of cheklovli) {
      expect(screen.getByText(r.qilaOlmaydi!)).toBeInTheDocument();
    }
  });
});
