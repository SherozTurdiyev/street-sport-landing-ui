import type { ReactNode } from 'react';
import { Space_Grotesk } from 'next/font/google';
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
        {children}
      </body>
    </html>
  );
}
