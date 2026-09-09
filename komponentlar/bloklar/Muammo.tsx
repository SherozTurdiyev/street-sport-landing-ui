import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Ketma } from '@/harakat/Ketma';
import { Bolim } from '../Bolim';
import { Kartochka } from '../Kartochka';

export function Muammo({ lang }: { lang: Lang }) {
  const t = kontent(lang).muammo;

  return (
    <Bolim id="muammo" sarlavha={t.sarlavha}>
      <Ketma className="grid gap-4 md:grid-cols-2">
        {[t.hozir, t.yechim].map((ustun, i) => (
          <Kartochka key={ustun.sarlavha}>
            <h3 className="font-semibold">{ustun.sarlavha}</h3>
            <ul className="mt-4 space-y-3">
              {ustun.bandlar.map((band) => (
                <li key={band} className="flex gap-3 text-sm text-matn-songan">
                  {/*
                    Belgi rangi ustunni ajratadi: chap tomon muammo,
                    o'ng tomon yechim. Matnning o'zi buni aytmaydi.
                  */}
                  <span
                    aria-hidden
                    className={
                      i === 0 ? 'text-matn-songan' : 'text-brend-yorug'
                    }
                  >
                    {i === 0 ? '·' : '✓'}
                  </span>
                  <span>{band}</span>
                </li>
              ))}
            </ul>
          </Kartochka>
        ))}
      </Ketma>
    </Bolim>
  );
}
