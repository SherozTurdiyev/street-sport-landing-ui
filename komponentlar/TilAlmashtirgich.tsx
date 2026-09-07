'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { boshqaTil, type Lang } from '@/lib/til';
import { kontent } from '@/content';

/**
 * `yol` — faqat test uchun ochilgan teshik. Ishlab chiqarishda
 * `usePathname()` beradi.
 */
export function TilAlmashtirgich({ lang, yol }: { lang: Lang; yol?: string }) {
  const joriyYol = usePathname();
  const boshqa = boshqaTil(lang);

  // Faqat BIRINCHI segment almashadi. Keyingi bosqichda ochiq bron
  // sayti qo'shilganda yo'llar chuqurlashadi va qolgan qismi
  // saqlanishi kerak.
  const segmentlar = (yol ?? joriyYol ?? `/${lang}`).split('/');
  segmentlar[1] = boshqa;
  const yangiYol = segmentlar.join('/');

  return (
    <Link
      href={yangiYol}
      hrefLang={boshqa}
      className="rounded-tugma border border-chegara px-3 py-1.5 text-sm text-matn-songan transition-colors hover:text-matn"
    >
      {/*
        `kontent(lang)` — `kontent(boshqa)` EMAS. `boshqaTilNomi`
        "shu tilda turgan odam uchun ikkinchi tilning nomi" degani:
        o'zbekcha faylda u 'Русский'. Boshqa fayldan olsak, yozuv
        teskari bo'lardi.
      */}
      {kontent(lang).panel.boshqaTilNomi}
    </Link>
  );
}
