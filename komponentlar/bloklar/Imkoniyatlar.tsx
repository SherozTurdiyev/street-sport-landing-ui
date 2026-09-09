import Image from 'next/image';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Ketma } from '@/harakat/Ketma';
import { Bolim } from '../Bolim';

export function Imkoniyatlar({ lang }: { lang: Lang }) {
  const t = kontent(lang).imkoniyatlar;

  return (
    <Bolim id="imkoniyatlar" sarlavha={t.sarlavha} izoh={t.izoh}>
      <Ketma className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {t.kartochkalar.map((k) => (
          <article
            key={k.sarlavha}
            className="overflow-hidden rounded-karta border border-chegara bg-fon-karta"
          >
            {/*
              `fill` + belgilangan nisbat ATAYLAB: suratlarning
              balandligi har xil (1520–2000px) va aniq o'lcham bersak
              kartochkalar turli bo'yda bo'lardi. `object-top` —
              ekranning eng muhim qismi yuqorida.

              `fill` ota-elementdan joylashuv oladi, shuning uchun
              o'rovchi `relative` bo'lishi SHART.
            */}
            <div className="relative aspect-[16/10] border-b border-chegara">
              <Image
                src={`/ekranlar/${k.surat}`}
                alt={k.suratAlt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-top"
              />
            </div>
            <div className="p-5">
              <h3 className="font-semibold">{k.sarlavha}</h3>
              <p className="mt-2 text-sm text-matn-songan">{k.matn}</p>
            </div>
          </article>
        ))}
      </Ketma>
    </Bolim>
  );
}
