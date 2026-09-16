import { apiManzil, xatoOl } from './api';

export type SavolTuri = 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT' | 'RATING';

export type OchiqSavol = {
  id: string;
  type: SavolTuri;
  text: string;
  required: boolean;
  options: { id: string; text: string }[];
};

/** Backend shartnomasi: API.md §14.6 `GET /public/surveys/active`. */
export type OchiqSorovnoma = {
  id: string;
  title: string;
  description: string | null;
  collectContact: boolean;
  questions: OchiqSavol[];
};

export type Javob = { optionIds?: string[]; text?: string; rating?: number };
export type Javoblar = Record<string, Javob>;
export type Kontakt = { fullName: string; phone: string };

export type YuborishTanasi = {
  fullName?: string;
  phone?: string;
  website: string;
  answers: (
    | { questionId: string; optionIds: string[] }
    | { questionId: string; text: string }
    | { questionId: string; rating: number }
  )[];
};

export type XatoTuri = 'majburiy' | 'ism' | 'telefon';
export type XatoKalitlari = Record<string, XatoTuri>;

const ISM_MIN = 3;
/** Operator kodi bilan mahalliy raqam — backend kamrog'ini rad etadi. */
const TELEFON_RAQAM_MIN = 9;

const raqamSoni = (s: string): number => (s.match(/\d/g) ?? []).length;

function javobBor(savol: OchiqSavol, j: Javob | undefined): boolean {
  if (!j) return false;
  if (savol.type === 'TEXT') return (j.text ?? '').trim() !== '';
  if (savol.type === 'RATING') return j.rating !== undefined;
  return (j.optionIds ?? []).length > 0;
}

/**
 * Backend ham tekshiradi, lekin foydalanuvchi javobni tarmoqqa
 * chiqmasdan ko'rishi kerak. Qoidalar backenddagi `validateAnswers`
 * bilan mos: bo'sh matn va bo'sh tanlov — javob berilmagan.
 */
export function tekshir(
  s: OchiqSorovnoma,
  javoblar: Javoblar,
  kontakt: Kontakt,
): XatoKalitlari {
  const xatolar: XatoKalitlari = {};
  if (s.collectContact) {
    if (kontakt.fullName.trim().length < ISM_MIN) xatolar.fullName = 'ism';
    if (raqamSoni(kontakt.phone) < TELEFON_RAQAM_MIN) xatolar.phone = 'telefon';
  }
  for (const savol of s.questions) {
    if (savol.required && !javobBor(savol, javoblar[savol.id])) {
      xatolar[savol.id] = 'majburiy';
    }
  }
  return xatolar;
}

export function tanaYasash(
  s: OchiqSorovnoma,
  javoblar: Javoblar,
  kontakt: Kontakt,
  website: string,
): YuborishTanasi {
  const answers: YuborishTanasi['answers'] = [];
  for (const savol of s.questions) {
    const j = javoblar[savol.id];
    if (!javobBor(savol, j) || !j) continue;
    if (savol.type === 'TEXT') {
      answers.push({ questionId: savol.id, text: (j.text ?? '').trim() });
    } else if (savol.type === 'RATING' && j.rating !== undefined) {
      answers.push({ questionId: savol.id, rating: j.rating });
    } else {
      answers.push({ questionId: savol.id, optionIds: j.optionIds ?? [] });
    }
  }
  return {
    // Anonim so'rovnomada kontakt YUBORILMAYDI — respondentga shunday
    // va'da qilingan (backend ham baribir tashlaydi).
    ...(s.collectContact
      ? { fullName: kontakt.fullName.trim(), phone: kontakt.phone.trim() }
      : {}),
    website,
    answers,
  };
}

export async function faolSorovnoma(): Promise<OchiqSorovnoma | null> {
  const javob = await fetch(apiManzil('/public/surveys/active'));
  if (!javob.ok) throw await xatoOl(javob);
  const tana = (await javob.json()) as { survey: OchiqSorovnoma | null };
  return tana.survey;
}

export async function javobYuborish(
  id: string,
  tana: YuborishTanasi,
): Promise<void> {
  const javob = await fetch(apiManzil(`/public/surveys/${id}/responses`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(tana),
  });
  if (!javob.ok) throw await xatoOl(javob);
}
