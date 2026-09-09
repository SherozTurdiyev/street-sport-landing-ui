import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// `next/font/google` qurilish paytida ishlaydigan plagin — jsdom da
// oddiy funksiya sifatida mavjud emas. `next/image` bilan bir xil
// naqsh (`komponentlar/bloklar/bloklar.test.tsx` ga qarang).
vi.mock('next/font/google', () => ({
  Space_Grotesk: () => ({ variable: '--font-asosiy' }),
}));

const { default: IldizLayout } = await import('./layout');

/*
 * motion boshlang'ich holatni (opacity: 0) server HTML iga ham
 * yozadi. JS o'chirilgan brauzerda sotuv sahifasi BO'SH qolardi.
 * Bu qoida shuni yopadi.
 *
 * Nega `renderToStaticMarkup`, `@testing-library/react` emas: React
 * KLIENTDA `noscript` bolalarini umuman chizmaydi va testing-library
 * bo'sh `<noscript></noscript>` ko'radi. Sahifa esa serverda
 * chiziladi — o'lchash kerak bo'lgan narsa aynan shu chiqish.
 */
describe('ildiz layout', () => {
  it('JS siz kontentni ko’rsatadigan noscript qoidasi bor', () => {
    const html = renderToStaticMarkup(<IldizLayout>salom</IldizLayout>);
    const noscript = html.match(/<noscript>(.*?)<\/noscript>/s)?.[1];

    expect(noscript).toBeDefined();
    expect(noscript).toContain('[data-chiquvchi]');
    expect(noscript).toContain('opacity:1');
    expect(noscript).toContain('transform:none');
  });
});
