import Image from 'next/image';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Ketma } from '@/harakat/Ketma';

const TELEFON_RAQAM = '+998939542111';
const TELEGRAM = 'https://t.me/streetsportadmin';
const ADMINKA = 'https://ss-admin.noventer.uz';

export function Pastki({ lang }: { lang: Lang }) {
  const t = kontent(lang).pastki;
  const yil = new Date().getFullYear();

  return (
    <footer className="border-t border-chegara px-4 py-12">
      <Ketma className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="StreetSport"
              width={32}
              height={32}
              className="rounded-lg"
            />
            <span className="font-semibold">StreetSport</span>
          </div>
          <p className="mt-3 text-sm text-matn-songan">{t.tavsif}</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold">{t.aloqaSarlavha}</h2>
          <ul className="mt-3 space-y-2 text-sm text-matn-songan">
            <li>
              {/* Telefondan ochgan odam bosib qo'ng'iroq qila olsin. */}
              <a href={`tel:${TELEFON_RAQAM}`} className="hover:text-matn">
                {t.telefon}
              </a>
            </li>
            <li>
              <a
                href={TELEGRAM}
                className="hover:text-matn"
                rel="noopener noreferrer"
                target="_blank"
              >
                {t.telegram}
              </a>
            </li>
            <li>{t.manzil}</li>
            <li>{t.tashkilot}</li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold">{t.havolalarSarlavha}</h2>
          <ul className="mt-3 space-y-2 text-sm text-matn-songan">
            {t.havolalar.map((h) => (
              <li key={h.langar}>
                {/* Pastki qism so'rovnoma sahifasida ham turadi —
                    yolg'iz langar u yerda ishlamaydi. */}
                <a href={`/${lang}${h.langar}`} className="hover:text-matn">
                  {h.yorliq}
                </a>
              </li>
            ))}
            <li>
              <a href={ADMINKA} className="hover:text-matn">
                {t.kirish}
              </a>
            </li>
          </ul>
        </div>
      </Ketma>

      <p className="mx-auto mt-10 max-w-6xl text-xs text-matn-songan">
        © {yil} {t.tashkilot}. {t.huquq}
      </p>
    </footer>
  );
}
