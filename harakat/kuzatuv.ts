'use client';

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';

const SOROV = '(prefers-reduced-motion: reduce)';

function obuna(qaytaOqi: () => void): () => void {
  const soorov = window.matchMedia(SOROV);
  soorov.addEventListener('change', qaytaOqi);
  return () => soorov.removeEventListener('change', qaytaOqi);
}

function joriyHolat(): boolean {
  return window.matchMedia(SOROV).matches;
}

/*
 * Serverda `matchMedia` yo'q. `false` qaytariladi — ya'ni server
 * animatsiyali variantni chizadi, gidratatsiyadan keyin esa haqiqiy
 * qiymat qo'llanadi. Bu `noscript` qoidasi bilan mos: JS siz
 * foydalanuvchi kontentni baribir ko'radi.
 */
function serverHolati(): boolean {
  return false;
}

/**
 * `prefers-reduced-motion` sozlamasini kuzatadi.
 *
 * Nega o'zimizniki, `motion` nikisi emas: `motion` bu qiymatni modul
 * darajasida BIR MARTA o'qiydi va keyin yangilamaydi — buni
 * kutubxonaning o'zi TODO bilan tan olgan. Foydalanuvchi sozlamani
 * sahifa ochilgandan keyin yoqsa, sahifa sezmasdi.
 *
 * `useSyncExternalStore` — React da tashqi manbaga obuna bo'lishning
 * standart yo'li. `useEffect` + `setState` ham ishlardi, lekin u
 * ortiqcha render boshlaydi va linter haqli ravishda ogohlantiradi.
 */
export function useHarakatKamaytirilgan(): boolean {
  return useSyncExternalStore(obuna, joriyHolat, serverHolati);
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
