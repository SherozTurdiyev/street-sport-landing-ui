'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * `prefers-reduced-motion` sozlamasini kuzatadi.
 *
 * Nega o'zimizniki, `motion` nikisi emas: birinchidan, `motion/react`
 * dan import qilish butun kutubxonani boshlang'ich bo'lakka tortadi
 * (o'lchab tekshirildi). Ikkinchidan, `motion` bu qiymatni modul
 * darajasida BIR MARTA o'qiydi va keyin yangilamaydi — buni
 * kutubxonaning o'zi TODO bilan tan olgan. Bu esa o'zgarishga javob
 * beradi.
 *
 * Serverda va birinchi renderda `false`: shundagina server bilan
 * klient bir xil HTML chizadi va React ogohlantirmaydi.
 */
export function useHarakatKamaytirilgan(): boolean {
  const [kamaytirilgan, setKamaytirilgan] = useState(false);

  useEffect(() => {
    const soorov = window.matchMedia('(prefers-reduced-motion: reduce)');
    setKamaytirilgan(soorov.matches);

    const ozgardi = (e: MediaQueryListEvent) => setKamaytirilgan(e.matches);
    soorov.addEventListener('change', ozgardi);
    return () => soorov.removeEventListener('change', ozgardi);
  }, []);

  return kamaytirilgan;
}

/**
 * Element ko'rinish maydoniga kirdimi. Bir marta ishlaydi va keyin
 * kuzatuvni yopadi — qayta chiqish animatsiyasi kerak emas.
 */
export function useKorindi(
  ref: RefObject<Element | null>,
  ulush = 0.5,
): boolean {
  const [korindi, setKorindi] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const kuzatgich = new IntersectionObserver(
      ([yozuv]) => {
        if (yozuv?.isIntersecting) {
          setKorindi(true);
          kuzatgich.disconnect();
        }
      },
      { threshold: ulush },
    );

    kuzatgich.observe(el);
    return () => kuzatgich.disconnect();
  }, [ref, ulush]);

  return korindi;
}
