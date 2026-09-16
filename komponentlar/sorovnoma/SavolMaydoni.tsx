'use client';

import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import type { Javob, OchiqSavol } from '@/lib/sorovnoma';

const BAHOLAR = [1, 2, 3, 4, 5] as const;

/**
 * Bitta savol. Radio/checkbox/baho — `fieldset` + `legend`: ekran
 * o'quvchi variantni o'qiganda savolni ham aytadi.
 */
export function SavolMaydoni({
  lang,
  savol,
  tartib,
  javob,
  xato,
  ozgartir,
}: {
  lang: Lang;
  savol: OchiqSavol;
  tartib: number;
  javob: Javob | undefined;
  xato: boolean;
  ozgartir: (j: Javob) => void;
}) {
  const t = kontent(lang).sorovnoma;
  const xatoId = `savol-${savol.id}-xato`;
  const sarlavha = (
    <>
      <span className="text-matn-songan">{tartib}. </span>
      {savol.text}
      {!savol.required && (
        <span className="ml-2 text-sm font-normal text-matn-songan">
          ({t.ixtiyoriy})
        </span>
      )}
    </>
  );
  const ramka =
    'rounded-karta border bg-fon-karta p-5 ' +
    (xato ? 'border-xato' : 'border-chegara');
  const xatoMatni = xato && (
    <p id={xatoId} className="mt-3 text-sm text-xato">
      {t.majburiy}
    </p>
  );

  if (savol.type === 'TEXT') {
    return (
      <div id={`savol-${savol.id}`} className={ramka}>
        <label
          htmlFor={`maydon-${savol.id}`}
          className="block text-lg font-semibold"
        >
          {sarlavha}
        </label>
        <textarea
          id={`maydon-${savol.id}`}
          rows={4}
          maxLength={2000}
          value={javob?.text ?? ''}
          onChange={(e) => ozgartir({ text: e.target.value })}
          aria-invalid={xato}
          aria-describedby={xato ? xatoId : undefined}
          className="mt-3 w-full rounded-xl border border-chegara bg-fon-input px-4 py-3 text-base outline-none focus:border-brend-yorug"
        />
        {xatoMatni}
      </div>
    );
  }

  if (savol.type === 'RATING') {
    return (
      <fieldset
        id={`savol-${savol.id}`}
        className={ramka}
        aria-describedby={xato ? xatoId : undefined}
      >
        <legend className="float-left w-full text-lg font-semibold">
          {sarlavha}
        </legend>
        <div className="clear-both flex gap-2 pt-3">
          {BAHOLAR.map((b) => {
            const tanlangan = javob?.rating === b;
            return (
              <button
                key={b}
                type="button"
                aria-pressed={tanlangan}
                onClick={() => ozgartir({ rating: b })}
                className={
                  'min-h-11 flex-1 rounded-tugma border text-base font-semibold transition-colors ' +
                  (tanlangan
                    ? 'border-brend bg-brend text-white'
                    : 'border-chegara bg-fon-input text-matn hover:border-brend-yorug')
                }
              >
                {b}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-sm text-matn-songan">
          <span>{t.bahoPast}</span>
          <span>{t.bahoYuqori}</span>
        </div>
        {xatoMatni}
      </fieldset>
    );
  }

  const kopTanlov = savol.type === 'MULTI_CHOICE';
  const tanlangan = javob?.optionIds ?? [];

  return (
    <fieldset
      id={`savol-${savol.id}`}
      className={ramka}
      aria-describedby={xato ? xatoId : undefined}
    >
      <legend className="float-left w-full text-lg font-semibold">
        {sarlavha}
      </legend>
      <div className="clear-both flex flex-col gap-2 pt-3">
        {kopTanlov && <p className="text-sm text-matn-songan">{t.birNecha}</p>}
        {savol.options.map((o) => {
          const belgilangan = tanlangan.includes(o.id);
          return (
            <label
              key={o.id}
              className={
                'flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 py-2 text-base transition-colors ' +
                (belgilangan
                  ? 'border-brend-yorug bg-brend/15'
                  : 'border-chegara bg-fon-input hover:border-brend-yorug')
              }
            >
              <input
                type={kopTanlov ? 'checkbox' : 'radio'}
                name={`savol-${savol.id}`}
                checked={belgilangan}
                onChange={() =>
                  ozgartir({
                    optionIds: kopTanlov
                      ? belgilangan
                        ? tanlangan.filter((id) => id !== o.id)
                        : [...tanlangan, o.id]
                      : [o.id],
                  })
                }
                className="h-5 w-5 accent-brend"
              />
              <span>{o.text}</span>
            </label>
          );
        })}
      </div>
      {xatoMatni}
    </fieldset>
  );
}
