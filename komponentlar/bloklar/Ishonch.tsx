import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Ketma } from '@/harakat/Ketma';
import { Bolim } from '../Bolim';
import { Kartochka } from '../Kartochka';

export function Ishonch({ lang }: { lang: Lang }) {
  const t = kontent(lang).ishonch;

  return (
    <Bolim id="ishonch" sarlavha={t.sarlavha}>
      <Ketma className="grid gap-4 sm:grid-cols-2">
        {t.kartochkalar.map((k) => (
          <Kartochka key={k.sarlavha}>
            <h3 className="font-semibold">{k.sarlavha}</h3>
            <p className="mt-2 text-sm text-matn-songan">{k.matn}</p>
          </Kartochka>
        ))}
      </Ketma>
    </Bolim>
  );
}
