'use client';

import { Children, type ReactNode } from 'react';
import { Chiquvchi } from './Chiquvchi';
import { ORALIQ } from './vaqt';

/**
 * Ro'yxatni ketma-ket chiqaradi: har element oldingisidan `ORALIQ`
 * kechroq.
 *
 * Grid yoki flex sinflari TASHQI konteynerga qo'yiladi — `Chiquvchi`
 * lar uning bevosita bolalari bo'lib qoladi va grid buzilmaydi.
 */
export function Ketma({
  children,
  className,
  rol,
}: {
  children: ReactNode;
  className?: string;
  /*
   * `Ketma` `div` chizadi va `li` `div` ichida turolmaydi. Semantik
   * ro'yxat kerak bo'lganda rol ARIA orqali beriladi.
   */
  rol?: 'list';
}) {
  return (
    <div className={className} role={rol}>
      {Children.map(children, (bola, i) => (
        // Ro'yxatda rolni QOBIQ oladi: ARIA da `list` ning bevosita
        // bolasi `listitem` bo'lishi shart va oradagi rolsiz `div`
        // bu bog'lanishni uzib qo'yishi mumkin.
        <Chiquvchi
          kechikish={i * ORALIQ}
          rol={rol === 'list' ? 'listitem' : undefined}
        >
          {bola}
        </Chiquvchi>
      ))}
    </div>
  );
}
