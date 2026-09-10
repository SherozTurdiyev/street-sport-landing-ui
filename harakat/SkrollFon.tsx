'use client';

import { useEffect, useState, type ReactNode } from 'react';

/**
 * Sahifa yuqorisida panel shaffof — ostidagi maydon surati
 * ko'rinadi. Skroll boshlangach fon qorayadi va xiralashadi,
 * shunda ustidan o'tayotgan kontent matnni bosmaydi.
 *
 * `children` prop orqali uzatiladi: logotip, matn va havolalar
 * SERVERDA chiziladi va klient bundle'iga tushmaydi.
 */
export function SkrollFon({ children }: { children: ReactNode }) {
  const [surildi, setSurildi] = useState(false);

  useEffect(() => {
    function tekshir() {
      setSurildi(window.scrollY > 8);
    }

    // Sahifa o'rtasidan qayta yuklansa ham to'g'ri holatdan boshlanadi.
    tekshir();

    // `passive` — bu tinglovchi hech qachon `preventDefault`
    // chaqirmaydi. Brauzerga shuni aytish skrollni ravon qoldiradi.
    window.addEventListener('scroll', tekshir, { passive: true });
    return () => window.removeEventListener('scroll', tekshir);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        surildi
          ? 'border-chegara bg-fon/80 backdrop-blur'
          : 'border-transparent bg-transparent'
      }`}
    >
      {children}
    </header>
  );
}
