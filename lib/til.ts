export const TILLAR = ['uz', 'ru'] as const;

export type Lang = (typeof TILLAR)[number];

/** O'zbekcha standart: auditoriya Toshkentdagi stadion egalari. */
export const STANDART_TIL: Lang = 'uz';

export function tilMi(x: string): x is Lang {
  return (TILLAR as readonly string[]).includes(x);
}

/** Til almashtirgich uchun: ikki tilda "boshqasi" bitta. */
export function boshqaTil(l: Lang): Lang {
  return l === 'uz' ? 'ru' : 'uz';
}
