import type { Lang } from './til';

/** Bitta stadionning oylik narxi — sahifadagi eng katta raqam. */
export const STADION_NARXI = 50_000;

export type TarifKaliti =
  'boshlangich' | 'standart' | 'biznes' | 'pro' | 'korporativ';

export type Tarif = {
  kalit: TarifKaliti;
  /** Oylik summa. `null` — kelishuv asosida yoki har biri alohida. */
  narx: number | null;
  /** Tarif qamraydigan eng ko'p stadion. `null` — chegarasiz. */
  maks: number | null;
  /** Tarif foydali bo'la boshlaydigan stadion soni — jadvalda ko'rsatiladi. */
  minFoydali: number;
};

/*
 * Chegaralar tasodifiy emas: 50 000 × 10 = 500 000,
 * 50 000 × 20 = 1 000 000, 50 000 × 40 = 2 000 000. Shu tenglik
 * tufayli 10, 20 va 40-stadion qo'shilganda to'lov sakramaydi.
 */
export const TARIFLAR: readonly Tarif[] = [
  { kalit: 'boshlangich', narx: null, maks: 9, minFoydali: 1 },
  { kalit: 'standart', narx: 500_000, maks: 19, minFoydali: 10 },
  { kalit: 'biznes', narx: 1_000_000, maks: 39, minFoydali: 20 },
  { kalit: 'pro', narx: 2_000_000, maks: 49, minFoydali: 40 },
  { kalit: 'korporativ', narx: null, maks: null, minFoydali: 50 },
];

export type NarxNatijasi = { narx: number | null; tarif: TarifKaliti };

/**
 * Mijoz qaysi biri arzon bo'lsa shuni to'laydi: har bir stadion uchun
 * alohida yoki mos keladigan paket.
 */
export function oylikNarx(stadionSoni: number): NarxNatijasi {
  const n = Math.max(0, Math.floor(stadionSoni));
  const alohida = STADION_NARXI * n;

  const paket = TARIFLAR.find(
    (t) => t.narx !== null && t.maks !== null && n <= t.maks,
  );

  if (paket === undefined) {
    // 50+ — jadvalda chegara yo'q, narx kelishuv asosida.
    return { narx: null, tarif: 'korporativ' };
  }

  return paket.narx! <= alohida
    ? { narx: paket.narx, tarif: paket.kalit }
    : { narx: alohida, tarif: 'boshlangich' };
}

/**
 * Ming ajratgichi tilga qarab. `Intl` ga locale QAT'IY beriladi —
 * aks holda server va brauzer turli natija berib, React mos
 * kelmaslik haqida ogohlantirardi.
 */
export function sonFormat(son: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'uz-UZ').format(son);
}
