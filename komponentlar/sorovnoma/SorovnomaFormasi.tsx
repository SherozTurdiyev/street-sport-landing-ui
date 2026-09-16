'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { ApiXatosi } from '@/lib/api';
import {
  faolSorovnoma,
  javobYuborish,
  tanaYasash,
  tekshir,
  type Javoblar,
  type OchiqSorovnoma,
  type XatoKalitlari,
} from '@/lib/sorovnoma';
import { Chiquvchi } from '@/harakat/Chiquvchi';
import { SavolMaydoni } from './SavolMaydoni';

type Holat =
  | { tur: 'yuklanmoqda' }
  | { tur: 'yuklashXato' }
  | { tur: 'yoq' }
  | { tur: 'forma'; s: OchiqSorovnoma }
  | { tur: 'rahmat' };

const kalit = (id: string) => `sorovnoma:${id}`;

/**
 * `localStorage` — faqat qulaylik: "bu brauzerdan yuborilgan". Himoya
 * backendda. Xususiy rejim yoki bloklangan sayt ma'lumotida o'qish
 * TASHLAYDI — forma baribir ishlashi kerak.
 */
function yuborilganmi(id: string): boolean {
  try {
    return window.localStorage.getItem(kalit(id)) === '1';
  } catch {
    return false;
  }
}

function belgila(id: string): void {
  try {
    window.localStorage.setItem(kalit(id), '1');
  } catch {
    // Saqlanmasa — keyingi tashrifda forma yana ochiladi, xolos.
  }
}

export function SorovnomaFormasi({ lang }: { lang: Lang }) {
  const t = kontent(lang).sorovnoma;
  const [holat, setHolat] = useState<Holat>({ tur: 'yuklanmoqda' });
  const [urinish, setUrinish] = useState(0);

  useEffect(() => {
    let bekor = false;
    faolSorovnoma()
      .then((s) => {
        if (bekor) return;
        if (s === null) setHolat({ tur: 'yoq' });
        else if (yuborilganmi(s.id)) setHolat({ tur: 'rahmat' });
        else setHolat({ tur: 'forma', s });
      })
      .catch(() => {
        if (!bekor) setHolat({ tur: 'yuklashXato' });
      });
    // Sahifadan tez chiqib ketilsa, kech kelgan javob holatni
    // o'zgartirmasin.
    return () => {
      bekor = true;
    };
  }, [urinish]);

  return (
    <section className="px-4 pb-20 pt-28 sm:pt-32">
      <div className="mx-auto max-w-2xl">
        {holat.tur === 'yuklanmoqda' && (
          <p role="status" className="text-center text-matn-songan">
            {t.yuklanmoqda}
          </p>
        )}

        {holat.tur === 'yuklashXato' && (
          <div className="text-center">
            <p role="alert" className="text-matn-songan">
              {t.yuklashXato}
            </p>
            <button
              type="button"
              onClick={() => {
                setHolat({ tur: 'yuklanmoqda' });
                setUrinish((n) => n + 1);
              }}
              className="mt-6 min-h-11 rounded-tugma bg-brend px-6 font-medium text-white hover:opacity-90"
            >
              {t.qaytaUrinish}
            </button>
          </div>
        )}

        {holat.tur === 'yoq' && (
          <Chiquvchi>
            <div className="rounded-karta border border-chegara bg-fon-karta p-8 text-center">
              <h1 className="text-2xl font-bold">{t.yoqSarlavha}</h1>
              <p className="mt-3 text-matn-songan">{t.yoqIzoh}</p>
              <Link
                href={`/${lang}`}
                className="mt-6 inline-flex min-h-11 items-center rounded-tugma bg-brend px-6 font-medium text-white hover:opacity-90"
              >
                {t.boshSahifaga}
              </Link>
            </div>
          </Chiquvchi>
        )}

        {holat.tur === 'rahmat' && (
          <Chiquvchi>
            <div
              role="status"
              className="rounded-karta border border-chegara bg-fon-karta p-8 text-center"
            >
              <p className="text-2xl font-bold">{t.rahmatSarlavha}</p>
              <p className="mt-3 text-matn-songan">{t.rahmatIzoh}</p>
              <Link
                href={`/${lang}`}
                className="mt-6 inline-flex min-h-11 items-center rounded-tugma border border-chegara px-6 text-matn-songan hover:text-matn"
              >
                {t.boshSahifaga}
              </Link>
            </div>
          </Chiquvchi>
        )}

        {holat.tur === 'forma' && (
          <Forma
            // Boshqa so'rovnoma kelsa, javoblar yangidan boshlanadi.
            key={holat.s.id}
            lang={lang}
            s={holat.s}
            tayyor={() => {
              belgila(holat.s.id);
              setHolat({ tur: 'rahmat' });
            }}
          />
        )}
      </div>
    </section>
  );
}

function Forma({
  lang,
  s,
  tayyor,
}: {
  lang: Lang;
  s: OchiqSorovnoma;
  tayyor: () => void;
}) {
  const t = kontent(lang).sorovnoma;
  const [javoblar, setJavoblar] = useState<Javoblar>({});
  const [ism, setIsm] = useState('');
  const [telefon, setTelefon] = useState('');
  const [xatolar, setXatolar] = useState<XatoKalitlari>({});
  const [umumiyXato, setUmumiyXato] = useState<string | null>(null);
  const [yuborilyapti, setYuborilyapti] = useState(false);
  const honeypot = useRef<HTMLInputElement>(null);

  async function yuborish(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (yuborilyapti) return;

    const kontakt = { fullName: ism, phone: telefon };
    const topilgan = tekshir(s, javoblar, kontakt);
    setXatolar(topilgan);
    setUmumiyXato(null);

    const birinchi = [
      'fullName',
      'phone',
      ...s.questions.map((q) => q.id),
    ].find((k) => topilgan[k] !== undefined);
    if (birinchi !== undefined) {
      const el = document.getElementById(
        birinchi === 'fullName' || birinchi === 'phone'
          ? birinchi
          : `savol-${birinchi}`,
      );
      // jsdom da `scrollIntoView` yo'q — ixtiyoriy chaqiruv.
      el?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      return;
    }

    setYuborilyapti(true);
    try {
      await javobYuborish(
        s.id,
        tanaYasash(s, javoblar, kontakt, honeypot.current?.value ?? ''),
      );
      tayyor();
    } catch (xato) {
      setYuborilyapti(false);
      setUmumiyXato(
        xato instanceof ApiXatosi && xato.status === 429
          ? t.kopUrinish
          : xato instanceof ApiXatosi &&
              xato.status === 400 &&
              xato.xabar !== undefined
            ? xato.xabar
            : t.xato,
      );
    }
  }

  return (
    <Chiquvchi>
      <form onSubmit={yuborish} noValidate>
        <h1 className="text-3xl font-bold sm:text-4xl">{s.title}</h1>
        {s.description !== null && (
          <p className="mt-3 whitespace-pre-line text-matn-songan">
            {s.description}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-4">
          {s.collectContact && (
            <div className="rounded-karta border border-chegara bg-fon-karta p-5">
              <Kiritma
                id="fullName"
                yorliq={t.ism.yorliq}
                ozgaYozuv={t.ism.ozgaYozuv}
                qiymat={ism}
                ozgartir={setIsm}
                xato={xatolar.fullName ? t.ism.xato : undefined}
              />
              <Kiritma
                id="phone"
                turi="tel"
                yorliq={t.telefon.yorliq}
                ozgaYozuv={t.telefon.ozgaYozuv}
                qiymat={telefon}
                ozgartir={setTelefon}
                xato={xatolar.phone ? t.telefon.xato : undefined}
              />
              <p className="text-sm text-matn-songan">{t.kontaktIzoh}</p>
            </div>
          )}

          {s.questions.map((q, i) => (
            <SavolMaydoni
              key={q.id}
              lang={lang}
              savol={q}
              tartib={i + 1}
              javob={javoblar[q.id]}
              xato={xatolar[q.id] !== undefined}
              ozgartir={(j) => {
                setJavoblar((old) => ({ ...old, [q.id]: j }));
                // Javob berilgach xato belgisi darrov ketadi.
                setXatolar((old) => {
                  if (old[q.id] === undefined) return old;
                  const { [q.id]: _, ...qolgan } = old;
                  return qolgan;
                });
              }}
            />
          ))}
        </div>

        {/* Honeypot — `DemoFormasi` dagi bilan bir xil sabab. */}
        <div
          aria-hidden="true"
          className="absolute left-[-9999px] h-0 w-0 overflow-hidden"
        >
          <label htmlFor="website">Website</label>
          <input
            ref={honeypot}
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>

        {umumiyXato !== null && (
          <p role="alert" className="mt-6 text-sm text-xato">
            {umumiyXato}
          </p>
        )}

        <button
          type="submit"
          disabled={yuborilyapti}
          className="mt-8 min-h-11 w-full rounded-tugma bg-brend px-6 py-3 text-base font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:w-auto"
        >
          {yuborilyapti ? t.yuborilmoqda : t.yuborish}
        </button>
      </form>
    </Chiquvchi>
  );
}

function Kiritma({
  id,
  yorliq,
  ozgaYozuv,
  qiymat,
  ozgartir,
  xato,
  turi = 'text',
}: {
  id: string;
  yorliq: string;
  ozgaYozuv: string;
  qiymat: string;
  ozgartir: (v: string) => void;
  xato?: string;
  turi?: string;
}) {
  const xatoId = `${id}-xato`;
  return (
    <div className="mb-4">
      <label htmlFor={id} className="text-sm text-matn-songan">
        {yorliq}
      </label>
      <input
        id={id}
        type={turi}
        value={qiymat}
        placeholder={ozgaYozuv}
        onChange={(e) => ozgartir(e.target.value)}
        aria-invalid={xato !== undefined}
        aria-describedby={xato === undefined ? undefined : xatoId}
        className={
          'mt-1.5 min-h-11 w-full rounded-xl border bg-fon-input px-4 py-2.5 text-base outline-none placeholder:text-matn-songan/60 focus:border-brend-yorug ' +
          (xato === undefined ? 'border-chegara' : 'border-xato')
        }
      />
      {xato !== undefined && (
        <p id={xatoId} className="mt-1.5 text-sm text-xato">
          {xato}
        </p>
      )}
    </div>
  );
}
