import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Ketma } from '@/harakat/Ketma';
import { Bolim } from '../Bolim';

export function Rollar({ lang }: { lang: Lang }) {
  const t = kontent(lang).rollar;

  return (
    <Bolim id="rollar" sarlavha={t.sarlavha} izoh={t.izoh}>
      <Ketma className="grid gap-4 lg:grid-cols-2">
        {t.rollar.map((rol) => (
          <article
            key={rol.nom}
            className="rounded-karta border border-chegara bg-fon-karta p-5"
          >
            {/* Yuqoridagi binafsha chiziq rolni ajratib turadi. */}
            <div aria-hidden className="mb-4 h-1 w-12 rounded-full bg-brend" />
            <h3 className="font-semibold">{rol.nom}</h3>
            <p className="mt-1 text-sm text-matn-songan">{rol.qamrov}</p>
            <ul className="mt-4 space-y-2">
              {rol.bandlar.map((band) => (
                <li key={band} className="flex gap-2 text-sm text-matn-songan">
                  <span aria-hidden className="text-brend-yorug">
                    ·
                  </span>
                  <span>{band}</span>
                </li>
              ))}
            </ul>
            {rol.qilaOlmaydi !== undefined && (
              <p className="mt-4 border-t border-chegara pt-4 text-sm text-matn-songan">
                <span className="font-semibold text-matn">
                  {t.qilaOlmaydiYorligi}
                </span>{' '}
                {rol.qilaOlmaydi}
              </p>
            )}
          </article>
        ))}
      </Ketma>
    </Bolim>
  );
}
