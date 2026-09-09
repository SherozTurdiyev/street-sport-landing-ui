import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TILLAR } from '@/lib/til';
import { kontent } from '@/content';
import { Sarlavha } from './Sarlavha';
import { Muammo } from './Muammo';
import { Komissiya } from './Komissiya';
import { Imkoniyatlar } from './Imkoniyatlar';
import { Rollar } from './Rollar';
import { Narx } from './Narx';
import { Ishonch } from './Ishonch';
import { Qadamlar } from './Qadamlar';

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

  it.each(TILLAR)('%s: fon surati bezak sifatida belgilangan', (lang) => {
    const { container } = render(<Sarlavha lang={lang} />);
    // Fon surati MA'NO tashimaydi. `alt=""` bo'lmasa, ekran
    // o'quvchisi fayl nomini o'qib berardi.
    const fon = container.querySelector('img[src="/maydon.webp"]');
    expect(fon).toHaveAttribute('alt', '');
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

describe('Narx bloki', () => {
  it.each(TILLAR)('%s: asosiy raqam eng ko’zga tashlanadi', (lang) => {
    const t = kontent(lang).narx;
    render(<Narx lang={lang} />);

    // Mijozlarning aksariyati 1–4 maydonli. Ular birinchi ko'radigan
    // raqam 50 000 bo'lishi kerak, 2 million emas.
    expect(
      screen.getByRole('heading', { level: 2, name: t.sarlavha }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('asosiy-narx')).toHaveTextContent('50');
  });

  it.each(TILLAR)('%s: beshta tarif qatori', (lang) => {
    render(<Narx lang={lang} />);
    // Sarlavha qatori + beshta tarif.
    expect(screen.getAllByRole('row')).toHaveLength(6);
  });

  it('tejash ustuni hisoblanadi, qo’lda yozilmaydi', () => {
    render(<Narx lang="uz" />);
    // Standart 19 stadiongacha: 19 × 50 000 = 950 000, paket 500 000,
    // ya'ni 450 000 tejaladi. Raqam jadvalda emas, lib/narx.ts da.
    expect(screen.getByTestId('tejash-standart')).toHaveTextContent('450');
    // Boshlang'ich va korporativda tejash yo'q.
    expect(screen.getByTestId('tejash-boshlangich')).toHaveTextContent('—');
    expect(screen.getByTestId('tejash-korporativ')).toHaveTextContent('—');
  });
});

describe('Ishonch bloki', () => {
  it.each(TILLAR)('%s: to’rtta qoida', (lang) => {
    const t = kontent(lang).ishonch;
    render(<Ishonch lang={lang} />);
    for (const k of t.kartochkalar) {
      expect(
        screen.getByRole('heading', { level: 3, name: k.sarlavha }),
      ).toBeInTheDocument();
    }
  });
});

describe('Qadamlar bloki', () => {
  it.each(TILLAR)('%s: shartlar va raqamlangan qadamlar', (lang) => {
    const t = kontent(lang).qadamlar;
    render(<Qadamlar lang={lang} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(
      t.shartlar.length + t.qadamlar.length,
    );
  });
});

describe('Qadamlar bloki semantikasi', () => {
  it.each(TILLAR)('%s: keyingi qadamlar ro’yxat bo’lib qoladi', (lang) => {
    const t = kontent(lang).qadamlar;
    render(<Qadamlar lang={lang} />);
    // Pas chizig'i uchun `ol` ni `div` ga almashtirdik — ro'yxat
    // semantikasi ARIA orqali saqlanishi SHART.
    const royxatlar = screen.getAllByRole('list');
    const elementlar = screen.getAllByRole('listitem');
    expect(royxatlar.length).toBeGreaterThanOrEqual(1);
    expect(elementlar.length).toBeGreaterThanOrEqual(t.qadamlar.length);
  });
});

describe('Narx bloki sanagichi', () => {
  it.each(TILLAR)('%s: asosiy narx matn sifatida turadi', (lang) => {
    const t = kontent(lang).narx;
    render(<Narx lang={lang} />);
    // Animatsiya ishlamasa ham raqam ko'rinishi SHART: qidiruv
    // tizimi va JS siz foydalanuvchi shuni o'qiydi.
    expect(screen.getByTestId('asosiy-narx')).toHaveTextContent(t.asosiySon);
  });
});
