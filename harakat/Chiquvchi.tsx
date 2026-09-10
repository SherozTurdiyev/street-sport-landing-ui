'use client';

import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { useHarakatKamaytirilgan } from './kuzatuv';
import { EGRI, MASOFA, VAQT } from './vaqt';

/**
 * Skrollda pastdan chiqadigan qobiq.
 *
 * MUHIM: `children` prop orqali uzatiladi va shu sabab ichidagi
 * kontent SERVERDA chiziladi — klient bundle'iga tushmaydi. Blokni
 * `'use client'` qilish o'rniga uni shu qobiqqa o'rash kerak.
 *
 * `data-chiquvchi` — noscript qoidasi shu belgini qidiradi
 * (`app/layout.tsx`).
 */
export function Chiquvchi({
  children,
  kechikish = 0,
  className,
  rol,
}: {
  children: ReactNode;
  /** s — ketma-ket chiqishda ishlatiladi. */
  kechikish?: number;
  className?: string;
  /*
   * Semantik ro'yxat ichida qobiq ro'yxat bilan element orasida
   * turib qolmasligi kerak: ARIA da `list` ning bevosita bolasi
   * `listitem` bo'lishi shart. Shuning uchun rolni qobiqning O'ZI
   * oladi (`Ketma` uni shunday uzatadi).
   */
  rol?: 'listitem';
}) {
  const kamaytirilgan = useHarakatKamaytirilgan();

  // Harakat kamaytirilgan bo'lsa animatsiya UMUMAN qurilmaydi:
  // element darhol o'z joyida turadi.
  if (kamaytirilgan) {
    return (
      <div data-chiquvchi className={className} role={rol}>
        {children}
      </div>
    );
  }

  return (
    <m.div
      data-chiquvchi
      className={className}
      role={rol}
      initial={{ opacity: 0, y: MASOFA }}
      whileInView={{ opacity: 1, y: 0 }}
      // `once` — pastga-yuqoriga skrollda qayta o'ynamaydi.
      // `margin` pastki chekka: element to'liq ko'rinishidan
      // sal oldin boshlanadi, shunda "kech qoldi" hissi bo'lmaydi.
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: VAQT.odatiy, ease: EGRI, delay: kechikish }}
    >
      {children}
    </m.div>
  );
}
