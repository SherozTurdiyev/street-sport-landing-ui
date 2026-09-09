'use client';

import type { ReactNode } from 'react';
import { LazyMotion } from 'motion/react';

/*
 * `LazyMotion` + `domAnimation` — motion ning kichik rejimi. To'liq
 * `motion` komponenti o'rniga `m` ishlatiladi va faqat DOM
 * animatsiyalari yuklanadi (layout animatsiyasi va drag emas —
 * bizga ular kerak emas).
 *
 * `strict` ATAYLAB: xato bilan to'liq `motion.div` ishlatilsa,
 * ishlash paytida ogohlantiradi. Usiz kichik rejim jimgina
 * buziladi va bundle o'sib ketadi.
 */
const xususiyatlar = () => import('./xususiyatlar').then((m) => m.default);

export function HarakatProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={xususiyatlar} strict>
      {children}
    </LazyMotion>
  );
}
