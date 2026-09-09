/*
 * Harakatning YAGONA manbai. O'nta blok bir xil his berishining
 * yagona sababi shu — raqamlar bitta joyda turadi.
 *
 * Blok ichida qo'lda yozilgan davomiylik yoki masofa — xato.
 */

/** Soniyada. */
export const VAQT = {
  /** Hover, bosish — darhol javob. */
  tez: 0.2,
  /** Chiqish animatsiyasi. */
  odatiy: 0.5,
  /** Katta elementlar: sarlavha surati, ekran surati. */
  sekin: 0.8,
} as const;

/*
 * easeOutExpo ga yaqin: boshida tez, oxirida silliq to'xtaydi.
 * Chiziqli harakat mexanik ko'rinadi.
 */
export const EGRI = [0.16, 1, 0.3, 1] as const;

/** px — element pastdan qancha ko'tarilib chiqadi. */
export const MASOFA = 24;

/** s — ketma-ket chiquvchi elementlar orasidagi oraliq. */
export const ORALIQ = 0.06;
