import Image from 'next/image';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Kartochka } from '../Kartochka';

export function Sarlavha({ lang }: { lang: Lang }) {
  const t = kontent(lang).sarlavha;

  return (
    <section className="px-4 pt-12 pb-14 sm:pt-20 sm:pb-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-brend-yorug">{t.yorliq}</p>
        <h1 className="mt-3 max-w-3xl text-3xl leading-tight font-bold sm:text-5xl">
          {t.sarlavha}
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-matn-songan">{t.tavsif}</p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#demo"
            className="rounded-tugma bg-brend px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
          >
            {t.tugma}
          </a>
          <span className="rounded-tugma border border-chegara px-4 py-2 text-sm text-matn-songan">
            {t.belgi}
          </span>
        </div>

        {/*
          `priority` — bu surat birinchi ekranda va sahifa tezligining
          asosiy o'lchovi (LCP) aynan shu bo'ladi.
        */}
        <div className="mt-12 overflow-hidden rounded-karta border border-chegara">
          <Image
            src="/ekranlar/04-kalendar.png"
            alt={t.suratAlt}
            width={2880}
            height={1800}
            priority
            sizes="(max-width: 1152px) 100vw, 1152px"
            className="w-full"
          />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {t.kartochkalar.map((k) => (
            <Kartochka key={k.yorliq}>
              <p className="text-sm text-matn-songan">{k.yorliq}</p>
              <p className="mt-1 font-semibold">{k.qiymat}</p>
              <p className="mt-2 text-sm text-matn-songan">{k.izoh}</p>
            </Kartochka>
          ))}
        </div>
      </div>
    </section>
  );
}
