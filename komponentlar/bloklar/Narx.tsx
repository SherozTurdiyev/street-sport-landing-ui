import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { oylikNarx, sonFormat, STADION_NARXI, TARIFLAR } from '@/lib/narx';
import { Chiquvchi } from '@/harakat/Chiquvchi';
import { Sanagich } from '@/harakat/Sanagich';
import { MarkaziyDoira } from '@/sport/MarkaziyDoira';
import { Bolim } from '../Bolim';

export function Narx({ lang }: { lang: Lang }) {
  const t = kontent(lang).narx;

  return (
    <Bolim id="narx" sarlavha={t.sarlavha}>
      {/* Eng katta raqam — bitta stadion narxi. Paketlar pastda. */}
      <div className="relative overflow-hidden rounded-karta border border-chegara bg-fon-karta p-8 text-center">
        {/*
          Doira raqam ORQASIDA turadi va uni nishonga o'xshatadi.
          Raqam va izohga `relative` berilgan: shunda ular tabiiy
          tartibda doira ustiga chiqadi.
        */}
        <MarkaziyDoira className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 text-chegara" />
        {/*
          `son` lib/narx.ts dagi STADION_NARXI dan olinadi, `matn`
          esa content dan — satrni tahlil qilish orqali emas.
        */}
        <Sanagich
          son={STADION_NARXI}
          matn={t.asosiySon}
          testId="asosiy-narx"
          className="relative text-5xl font-bold text-brend-yorug sm:text-6xl"
        />
        <p className="relative mt-3 text-matn-songan">{t.asosiyIzoh}</p>
      </div>

      <h3 className="mt-10 font-semibold">{t.paketlarSarlavha}</h3>
      <p className="mt-2 max-w-3xl text-sm text-matn-songan">
        {t.paketlarIzoh}
      </p>

      {/*
        Keng jadval telefonda o'z ichida suriladi, sahifa emas.

        Chiquvchi JADVALNI o'raydi, qatorlarni emas: Ketma `div`
        chizadi va `tbody` ichida `div` HTML ni buzardi.
      */}
      <Chiquvchi className="mt-5 overflow-x-auto">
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
      </Chiquvchi>

      <p className="mt-4 text-sm text-matn-songan">{t.eslatma}</p>
    </Bolim>
  );
}
