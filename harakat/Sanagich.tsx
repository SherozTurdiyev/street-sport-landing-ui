'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { EGRI, VAQT } from './vaqt';

/*
 * Bezier egrisining oxirgi nuqtasi bo'yicha soddalashtirilgan
 * yaqinlashuv: boshida tez, oxirida sekin. `motion` ning `animate` si
 * bu yerda ortiqcha bo'lardi — bizga DOM xususiyati emas, MATN kerak.
 */
function egriQiymat(t: number): number {
  const [, , , y2] = EGRI;
  return 1 - Math.pow(1 - t, 3 * y2);
}

/**
 * Ko'ringanda nolgan sanaydigan raqam.
 *
 * `matn` — tayyor formatlangan yakuniy qiymat va u boshlang'ich
 * holatda ham, animatsiyadan keyin ham aynan shu ko'rinishda
 * qaytadi. Ya'ni JS ishlamasa yoki harakat kamaytirilgan bo'lsa,
 * foydalanuvchi va qidiruv roboti to'g'ri raqamni ko'radi.
 *
 * `son` faqat sanash uchun. Formatlashni komponent o'zi qilsa,
 * `content/uz.ts` dagi formatdan chetga chiqib ketardi.
 */
export function Sanagich({
  son,
  matn,
  className,
  testId,
}: {
  son: number;
  matn: string;
  className?: string;
  /** Narx bloki mavjud `asosiy-narx` testini shu orqali saqlaydi. */
  testId?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const kamaytirilgan = useReducedMotion();
  const korindi = useInView(ref, { once: true, amount: 0.5 });
  const [joriy, setJoriy] = useState<number | null>(null);

  useEffect(() => {
    if (kamaytirilgan || !korindi) return;

    let ramka = 0;
    const boshlandi = performance.now();
    const davomiylik = VAQT.sekin * 1000;

    function qadam(hozir: number) {
      const t = Math.min(1, (hozir - boshlandi) / davomiylik);
      setJoriy(Math.round(son * egriQiymat(t)));
      if (t < 1) {
        ramka = requestAnimationFrame(qadam);
      } else {
        // Oxirida `null` ga qaytadi: shunda ekranda yana `matn`
        // turadi va formatlash bir joydan keladi.
        setJoriy(null);
      }
    }

    ramka = requestAnimationFrame(qadam);
    return () => cancelAnimationFrame(ramka);
  }, [kamaytirilgan, korindi, son]);

  return (
    <p ref={ref} className={className} data-testid={testId}>
      {joriy === null ? matn : joriy.toLocaleString('ru-RU')}
    </p>
  );
}
