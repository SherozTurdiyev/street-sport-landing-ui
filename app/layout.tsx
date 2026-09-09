import type { ReactNode } from 'react';
import { Space_Grotesk } from 'next/font/google';
import { HarakatProvider } from '@/harakat/HarakatProvider';
import './globals.css';

/*
 * `next/font` shriftni qurilish paytida yuklab, o'z domenimizdan
 * beradi: Google'ga so'rov ketmaydi va matn sakramaydi.
 */
const shrift = Space_Grotesk({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-asosiy',
});

export default function IldizLayout({ children }: { children: ReactNode }) {
  // `lang` atributi `[lang]/layout.tsx` da aniq tilga qo'yiladi.
  // Bu yerda ildiz sifatida o'zbekcha turadi.
  return (
    <html lang="uz" className={shrift.variable}>
      <body className="font-[family-name:var(--font-asosiy)] antialiased">
        {/*
          motion boshlang'ich holatni server HTML iga ham yozadi
          (opacity: 0). JS o'chirilgan brauzerda sahifa bo'sh
          qolardi — bu qoida shuni yopadi.

          Diqqat: bu JS O'CHIRILGAN holatni yopadi. JS yuklanib
          keyin XATO bersa, kontent baribir yashirin qoladi. Buni
          to'liq yopib bo'lmaydi (spec 6.4).
        */}
        <noscript>
          <style>{`[data-chiquvchi]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <HarakatProvider>{children}</HarakatProvider>
      </body>
    </html>
  );
}
