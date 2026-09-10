'use client';

import * as m from 'motion/react-m';
import { useHarakatKamaytirilgan } from '@/harakat/kuzatuv';
import { EGRI, VAQT } from '@/harakat/vaqt';

/**
 * "Keyingi qadam" ro'yxatining chap tomonidan o'tuvchi uzuq yoy —
 * pas sxemasi. Blok mazmunan ketma-ketlik, shuning uchun belgi
 * mazmunga mos tushadi.
 *
 * `pathLength={1}` — motion ga chiziq uzunligini 0..1 oralig'ida
 * berish imkonini beradi va haqiqiy piksel uzunligini hisoblash
 * kerak bo'lmaydi.
 */
export function PasChizigi() {
  const kamaytirilgan = useHarakatKamaytirilgan();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 240"
      fill="none"
      preserveAspectRatio="none"
      className="pointer-events-none absolute top-0 left-0 h-full w-10 text-brend-yorug/30"
    >
      <m.path
        d="M 20 10 C 4 70, 36 130, 20 230"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="4 6"
        pathLength={1}
        // Harakat kamaytirilganda chiziq darhol to'liq holatda
        // turadi — `initial={false}` boshlang'ich holatni o'tkazib
        // yuboradi.
        initial={kamaytirilgan ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: '0px 0px -60px 0px' }}
        transition={{ duration: VAQT.sekin, ease: EGRI }}
      />
    </svg>
  );
}
