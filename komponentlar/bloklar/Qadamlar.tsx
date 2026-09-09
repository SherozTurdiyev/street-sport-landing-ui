import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Ketma } from '@/harakat/Ketma';
import { PasChizigi } from '@/sport/PasChizigi';
import { Bolim } from '../Bolim';

export function Qadamlar({ lang }: { lang: Lang }) {
  const t = kontent(lang).qadamlar;

  return (
    <Bolim id="qadamlar" sarlavha={t.sarlavha}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {t.shartlar.map((shart) => (
          <li
            key={shart}
            className="flex gap-3 rounded-karta border border-chegara bg-fon-karta p-4 text-sm text-matn-songan"
          >
            <span aria-hidden className="text-brend-yorug">
              ✓
            </span>
            <span>{shart}</span>
          </li>
        ))}
      </ul>

      <h3 className="mt-10 font-semibold">{t.keyingiSarlavha}</h3>
      {/*
        `relative` SHART: PasChizigi `absolute` va u shu konteynerga
        nisbatan joylashadi. `pl-14` — chiziqqa joy.
      */}
      <div className="relative mt-4 pl-14">
        <PasChizigi />
        {/*
          Raqamlangan ro'yxat: tartib bu yerda ma'noga ega. `ol` emas,
          chunki `Ketma` har elementni `div` ga o'raydi va `li` `div`
          ichida turolmaydi. Semantika ARIA orqali saqlanadi —
          `rol="list"` bergan `Ketma` bolalariga `listitem` ni O'ZI
          qo'yadi.
        */}
        <Ketma className="space-y-3" rol="list">
          {t.qadamlar.map((qadam, i) => (
            <div key={qadam} className="flex gap-4">
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brend text-sm font-semibold text-white"
              >
                {i + 1}
              </span>
              <span className="pt-1 text-matn-songan">{qadam}</span>
            </div>
          ))}
        </Ketma>
      </div>
    </Bolim>
  );
}
