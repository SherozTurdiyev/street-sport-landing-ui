'use client';

import { useState, type FormEvent } from 'react';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { ApiXatosi, demoYuborish } from '@/lib/api';
import { Chiquvchi } from '@/harakat/Chiquvchi';
import { Ketma } from '@/harakat/Ketma';
import { Bolim } from '../Bolim';

type Holat = 'boshlangich' | 'yuborilmoqda' | 'tayyor';
type Xatolar = { ism?: string; telefon?: string; umumiy?: string };

/** Faqat raqamlarni sanaydi: "+998 90 123 45 67" → 12 ta. */
function raqamSoni(qiymat: string): number {
  return (qiymat.match(/\d/g) ?? []).length;
}

export function DemoFormasi({ lang }: { lang: Lang }) {
  const t = kontent(lang).forma;
  const [holat, setHolat] = useState<Holat>('boshlangich');
  const [xatolar, setXatolar] = useState<Xatolar>({});

  async function yuborish(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (holat === 'yuborilmoqda') return;

    const forma = e.currentTarget;
    const malumot = new FormData(forma);
    const ism = String(malumot.get('fullName') ?? '').trim();
    const telefon = String(malumot.get('phone') ?? '').trim();

    // Tekshiruv tarmoqqa chiqmasdan: backend ham tekshiradi, lekin
    // foydalanuvchi javobni darrov ko'rishi kerak.
    const yangi: Xatolar = {};
    if (ism.length < 3) yangi.ism = t.ism.xato;
    // 9 ta raqam — operator kodi bilan mahalliy raqam. Kamrog'i
    // bo'lsa backend baribir rad etardi.
    if (raqamSoni(telefon) < 9) yangi.telefon = t.telefon.xato;
    if (Object.keys(yangi).length > 0) {
      setXatolar(yangi);
      return;
    }

    setXatolar({});
    setHolat('yuborilmoqda');

    const sonMatn = String(malumot.get('venueCount') ?? '').trim();
    const soni = Number.parseInt(sonMatn, 10);
    const shahar = String(malumot.get('city') ?? '').trim();
    const izoh = String(malumot.get('comment') ?? '').trim();

    try {
      await demoYuborish({
        fullName: ism,
        phone: telefon,
        // Bo'sh maydon YUBORILMAYDI: `venueCount` uchun bo'sh satr
        // NaN bo'lardi va backend uni 400 bilan rad etardi.
        ...(Number.isFinite(soni) && soni > 0 ? { venueCount: soni } : {}),
        ...(shahar !== '' ? { city: shahar } : {}),
        ...(izoh !== '' ? { comment: izoh } : {}),
        website: String(malumot.get('website') ?? ''),
      });
      setHolat('tayyor');
    } catch (xato) {
      setHolat('boshlangich');
      setXatolar({
        umumiy:
          xato instanceof ApiXatosi && xato.status === 429
            ? t.kopUrinish
            : t.xato,
      });
    }
  }

  if (holat === 'tayyor') {
    return (
      <Bolim id="demo" sarlavha={t.sarlavha}>
        {/* `role="status"` — ekran o'quvchi natijani o'zi aytadi. */}
        <Chiquvchi>
          <div
            role="status"
            className="rounded-karta border border-chegara bg-fon-karta p-8 text-center"
          >
            <p className="text-lg font-semibold">{t.muvaffaqiyat}</p>
            <p className="mt-2 text-matn-songan">{t.muvaffaqiyatIzoh}</p>
          </div>
        </Chiquvchi>
      </Bolim>
    );
  }

  const yuborilyapti = holat === 'yuborilmoqda';

  return (
    <Bolim id="demo" sarlavha={t.sarlavha} izoh={t.izoh}>
      <form
        onSubmit={yuborish}
        noValidate
        className="max-w-2xl rounded-karta border border-chegara bg-fon-karta p-6"
      >
        {/*
          Honeypot va yuborish tugmasi Ketma dan TASHQARIDA: honeypot
          ekrandan tashqarida turadi va uni qobiqqa o'rash ortiqcha,
          tugma esa forma pastida darhol ko'rinishi kerak.
        */}
        <Ketma>
          <Maydon
            nom="fullName"
            yorliq={t.ism.yorliq}
            ozgaYozuv={t.ism.ozgaYozuv}
            xato={xatolar.ism}
            talab
          />
          <Maydon
            nom="phone"
            turi="tel"
            yorliq={t.telefon.yorliq}
            ozgaYozuv={t.telefon.ozgaYozuv}
            xato={xatolar.telefon}
            talab
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Maydon
              nom="venueCount"
              turi="number"
              yorliq={t.stadionSoni.yorliq}
              ozgaYozuv={t.stadionSoni.ozgaYozuv}
            />
            <Maydon
              nom="city"
              yorliq={t.shahar.yorliq}
              ozgaYozuv={t.shahar.ozgaYozuv}
            />
          </div>
          <Maydon
            nom="comment"
            kopQatorli
            yorliq={t.izohMaydoni.yorliq}
            ozgaYozuv={t.izohMaydoni.ozgaYozuv}
          />
        </Ketma>

        {/*
          Honeypot. `display:none` ATAYLAB ishlatilmaydi — ko'p bot
          yashirin maydonni aniqlab, uni tashlab ketadi. Ekrandan
          tashqariga chiqarish esa ular uchun ko'rinmaydi.
        */}
        <div
          aria-hidden="true"
          className="absolute left-[-9999px] h-0 w-0 overflow-hidden"
        >
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            defaultValue=""
          />
        </div>

        {xatolar.umumiy !== undefined && (
          <p role="alert" className="mt-4 text-sm text-xato">
            {xatolar.umumiy}
          </p>
        )}

        <button
          type="submit"
          disabled={yuborilyapti}
          className="mt-6 w-full rounded-tugma bg-brend px-6 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:w-auto"
        >
          {yuborilyapti ? t.yuborilmoqda : t.yuborish}
        </button>

        <p className="mt-4 text-xs text-matn-songan">{t.maxfiylik}</p>
      </form>
    </Bolim>
  );
}

function Maydon({
  nom,
  yorliq,
  ozgaYozuv,
  xato,
  turi = 'text',
  talab = false,
  kopQatorli = false,
}: {
  nom: string;
  yorliq: string;
  ozgaYozuv: string;
  xato?: string;
  turi?: string;
  talab?: boolean;
  kopQatorli?: boolean;
}) {
  const xatoId = `${nom}-xato`;
  const uslub =
    'mt-1.5 w-full rounded-xl border bg-fon-input px-4 py-2.5 outline-none placeholder:text-matn-songan/60 focus:border-brend-yorug ' +
    (xato === undefined ? 'border-chegara' : 'border-xato');

  return (
    <div className="mb-4">
      <label htmlFor={nom} className="text-sm text-matn-songan">
        {yorliq}
      </label>
      {kopQatorli ? (
        <textarea
          id={nom}
          name={nom}
          rows={3}
          placeholder={ozgaYozuv}
          className={uslub}
        />
      ) : (
        <input
          id={nom}
          name={nom}
          type={turi}
          placeholder={ozgaYozuv}
          required={talab}
          // `aria-invalid` va `aria-describedby` — ekran o'quvchi
          // qaysi maydonda xato borligini aytishi uchun.
          aria-invalid={xato !== undefined}
          aria-describedby={xato === undefined ? undefined : xatoId}
          className={uslub}
        />
      )}
      {xato !== undefined && (
        <p id={xatoId} className="mt-1.5 text-sm text-xato">
          {xato}
        </p>
      )}
    </div>
  );
}
