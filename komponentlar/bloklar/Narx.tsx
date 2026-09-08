import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { oylikNarx, sonFormat, STADION_NARXI, TARIFLAR } from '@/lib/narx';
import { Bolim } from '../Bolim';

export function Narx({ lang }: { lang: Lang }) {
  const t = kontent(lang).narx;

  return (
    <Bolim id="narx" sarlavha={t.sarlavha}>
      {/* Eng katta raqam — bitta stadion narxi. Paketlar pastda. */}
      <div className="rounded-karta border border-chegara bg-fon-karta p-8 text-center">
        <p
          data-testid="asosiy-narx"
          className="text-5xl font-bold text-brend-yorug sm:text-6xl"
        >
          {t.asosiySon}
        </p>
        <p className="mt-3 text-matn-songan">{t.asosiyIzoh}</p>
      </div>

      <h3 className="mt-10 font-semibold">{t.paketlarSarlavha}</h3>
      <p className="mt-2 max-w-3xl text-sm text-matn-songan">
        {t.paketlarIzoh}
      </p>

      {/* Keng jadval telefonda o'z ichida suriladi, sahifa emas. */}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-chegara text-matn-songan">
              <th className="py-3 pr-4 font-medium">{t.ustunlar.tarif}</th>
              <th className="py-3 pr-4 font-medium">{t.ustunlar.narx}</th>
              <th className="py-3 pr-4 font-medium">{t.ustunlar.qachon}</th>
              <th className="py-3 font-medium">{t.ustunlar.tejash}</th>
            </tr>
          </thead>
          <tbody>
            {TARIFLAR.map((tarif) => {
              // Tejash paket foydali bo'ladigan ENG YUQORI nuqtada
              // hisoblanadi — mijoz uchun eng katta foyda shu yerda.
              // `oylikNarx` ATAYLAB: u "qaysi biri arzon" qoidasining
              // yagona manbasi, jadval esa uni takrorlamasligi kerak.
              const cheka = tarif.maks;
              const tejash =
                cheka === null
                  ? 0
                  : STADION_NARXI * cheka - (oylikNarx(cheka).narx ?? 0);

              return (
                <tr key={tarif.kalit} className="border-b border-chegara">
                  <td className="py-3 pr-4 font-medium">
                    {t.nomlar[tarif.kalit]}
                  </td>
                  <td className="py-3 pr-4">
                    {tarif.narx === null
                      ? tarif.kalit === 'korporativ'
                        ? t.kelishuv
                        : t.harBiri
                      : sonFormat(tarif.narx, lang)}
                  </td>
                  <td className="py-3 pr-4 text-matn-songan">
                    {tarif.minFoydali} {t.stadiondan}
                  </td>
                  <td
                    data-testid={`tejash-${tarif.kalit}`}
                    className="py-3 text-matn-songan"
                  >
                    {tejash > 0 && cheka !== null
                      ? `${sonFormat(tejash, lang)} (${cheka} ${t.tejashOrni})`
                      : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm text-matn-songan">{t.eslatma}</p>
    </Bolim>
  );
}
