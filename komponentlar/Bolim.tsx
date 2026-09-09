import type { ReactNode } from 'react';
import { MarkaziyChiziq } from '@/sport/MarkaziyChiziq';

/**
 * Har bir blok shu qobiqda turadi: bir xil kenglik, bir xil bo'shliq,
 * bir xil sarlavha uslubi. Aks holda o'nta blok o'nta xil bo'lardi.
 */
export function Bolim({
  id,
  sarlavha,
  izoh,
  children,
}: {
  id?: string;
  sarlavha?: string;
  izoh?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl">
        {/*
          Ajratgich shu yerda BIR MARTA qo'shiladi va `Bolim` ni
          ishlatadigan har bir blokda avtomatik paydo bo'ladi.
          `Sarlavha` `Bolim` ni ishlatmaydi — unda chiziq bo'lmaydi,
          kerak ham emas: u sahifaning boshi.
        */}
        <MarkaziyChiziq />
        {sarlavha !== undefined && (
          <h2 className="text-2xl font-bold sm:text-3xl">{sarlavha}</h2>
        )}
        {izoh !== undefined && (
          <p className="mt-3 max-w-3xl text-matn-songan">{izoh}</p>
        )}
        <div className={sarlavha !== undefined ? 'mt-8' : ''}>{children}</div>
      </div>
    </section>
  );
}
