import { describe, expect, it } from 'vitest';
import { kontent } from './index';
import { TILLAR } from '@/lib/til';

/**
 * Tuzilma mosligini TypeScript ushlaydi — bir tilda maydon qo'shib
 * ikkinchisida unutilsa `tsc` yiqiladi. Bu test esa tiplar ushlay
 * OLMAYDIGAN narsani tekshiradi: bo'sh satr. `''` ham `string`, ya'ni
 * kompilyator uchun to'g'ri, saytda esa bo'sh joy bo'lib ko'rinardi.
 */
function bosqSatrlar(qiymat: unknown, yol: string[] = []): string[] {
  if (typeof qiymat === 'string') {
    return qiymat.trim() === '' ? [yol.join('.')] : [];
  }
  if (Array.isArray(qiymat)) {
    return qiymat.flatMap((el, i) => bosqSatrlar(el, [...yol, String(i)]));
  }
  if (qiymat !== null && typeof qiymat === 'object') {
    return Object.entries(qiymat).flatMap(([k, v]) =>
      bosqSatrlar(v, [...yol, k]),
    );
  }
  return [];
}

describe('kontent', () => {
  it.each(TILLAR)('%s da bo`sh matn yo`q', (lang) => {
    expect(bosqSatrlar(kontent(lang))).toEqual([]);
  });

  it('har bir til o`z tilida yozilgan', () => {
    // Nusxa-joylashtirishda ruscha fayl o'zbekcha qolib ketishi mumkin
    // va TypeScript buni ko'rmaydi. Kirill harfi eng arzon belgi.
    expect(kontent('ru').meta.title).toMatch(/[А-Яа-я]/);
    expect(kontent('uz').meta.title).not.toMatch(/[А-Яа-я]/);
  });
});
