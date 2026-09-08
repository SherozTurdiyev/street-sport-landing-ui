import { describe, expect, it } from 'vitest';
import { oylikNarx, STADION_NARXI } from './narx';

describe('oylikNarx', () => {
  it('kam stadionda har biri uchun alohida', () => {
    expect(oylikNarx(1)).toEqual({ narx: 50_000, tarif: 'boshlangich' });
    expect(oylikNarx(9)).toEqual({ narx: 450_000, tarif: 'boshlangich' });
  });

  it('paket arzon bo’lganda paketga o’tadi', () => {
    // 15 × 50 000 = 750 000, paket esa 500 000.
    expect(oylikNarx(15)).toEqual({ narx: 500_000, tarif: 'standart' });
    expect(oylikNarx(25)).toEqual({ narx: 1_000_000, tarif: 'biznes' });
  });

  it('chegarada paket bilan alohida narx teng', () => {
    // Aynan shu tenglik sakrashni yo'q qiladi: 10-stadion qo'shilganda
    // to'lov o'zgarmaydi.
    expect(oylikNarx(10).narx).toBe(STADION_NARXI * 10);
    expect(oylikNarx(20).narx).toBe(STADION_NARXI * 20);
    expect(oylikNarx(40).narx).toBe(STADION_NARXI * 40);
  });

  it('50 va undan ko’pi kelishuv asosida', () => {
    expect(oylikNarx(50)).toEqual({ narx: null, tarif: 'korporativ' });
    expect(oylikNarx(120)).toEqual({ narx: null, tarif: 'korporativ' });
  });

  it('hech qachon har biri 50 000 dan qimmat bo’lmaydi', () => {
    // Paketning butun ma'nosi shu. Jadvalda xato bo'lsa shu yerda
    // ushlanadi.
    for (let n = 1; n <= 49; n++) {
      expect(oylikNarx(n).narx).toBeLessThanOrEqual(STADION_NARXI * n);
    }
  });

  it('stadion qo’shilganda to’lov kamaymaydi', () => {
    // Teskarisi bo'lsa, mijoz "yana bitta maydon qo'shsam arzonroq
    // bo'ladimi?" degan savolga tushardi.
    for (let n = 1; n <= 48; n++) {
      expect(oylikNarx(n + 1).narx!).toBeGreaterThanOrEqual(oylikNarx(n).narx!);
    }
  });

  it('noto’g’ri son uchun boshlang’ich tarif', () => {
    expect(oylikNarx(0).narx).toBe(0);
  });
});
