# So'rovnoma sahifasi — landing. Implementatsiya rejasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/[lang]/sorovnoma` — faol so'rovnomani ko'rsatadi, to'ldirtiradi
va backendga yuboradi; panelda doimiy "So'rovnoma" bandi.

**Architecture:** Statik server sahifa (Panel + Pastki) ichida bitta
mijoz komponenti. Ma'lumot brauzerda `GET /public/surveys/active` dan
olinadi. Tekshiruv va yuboriladigan tana sof funksiyalarda
(`lib/sorovnoma.ts`) va unit testda; komponent holatlari
Testing Library bilan.

**Tech Stack:** Next.js 16.3 (App Router, `output: standalone`), React 19,
Tailwind 4, Vitest 4 + Testing Library.

**Spec:** `../street-sport-back-api/docs/superpowers/specs/2026-09-16-sorovnomalar-design.md` (§8).
Backend shartnomasi: `../street-sport-back-api/docs/API.md` §14.6.

## Global Constraints

- `AGENTS.md`: Next kodi yozishdan oldin `node_modules/next/dist/docs/` dagi tegishli qo'llanma o'qiladi. O'qilgan: `generate-metadata.md` — metadata segmentlar orasida **sayoz** birlashadi (`robots`, `alternates` sahifada berilsa to'liq almashadi, `openGraph` layoutdan meros).
- Sahifa `robots: { index: false }`; `app/sitemap.ts` ga **qo'shilmaydi**.
- Barcha matnlar `content/uz.ts` va `content/ru.ts` da (`Kontent` tipi orqali); so'rovnoma mazmuni backenddan, tarjima qilinmaydi.
- Kodda va izohlarda ASCII `'`; test nomlarida `’` (U+2019) — repo uslubi.
- Nazoratlar kamida 44px (`min-h-11`), shrift 16px (`text-base`) — iOS zoom.
- `localStorage` faqat qulaylik: har o'qish/yozish `try/catch`.
- Tekshiruv: `npm run lint && npx tsc --noEmit && npx vitest run <fayl>`; oxirida `npm test` va `npm run build`.
- Kommit oxirida `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`. Tarmoq `feat/sorovnomalar`. `git stash` yo'q.

## Fayl tuzilmasi

| Fayl | Mas'uliyat |
|---|---|
| `lib/api.ts` | `apiManzil(yol)` ajratiladi, `ApiXatosi` ga ixtiyoriy `xabar` |
| `lib/sorovnoma.ts` | Tiplar, `faolSorovnoma`, `javobYuborish`, `tekshir`, `tanaYasash` |
| `lib/sorovnoma.test.ts` | Sof funksiyalar + fetch |
| `content/types.ts`, `uz.ts`, `ru.ts` | `panel.sorovnoma`, `sorovnoma` bo'limi |
| `komponentlar/sorovnoma/SavolMaydoni.tsx` | Bitta savolning nazorati (4 tur) |
| `komponentlar/sorovnoma/SorovnomaFormasi.tsx` | Holatlar mashinasi |
| `komponentlar/sorovnoma/SorovnomaFormasi.test.tsx` | Komponent testlari |
| `app/[lang]/sorovnoma/page.tsx` | Statik qobiq + metadata |
| `komponentlar/Panel.tsx`, `komponentlar/Panel.test.tsx` | Band va `#demo` tuzatish |
| `komponentlar/bloklar/Pastki.tsx` | Langarlar bosh sahifaga |

---

### Task 1: API va sof qoidalar

**Files:**
- Modify: `lib/api.ts`
- Create: `lib/sorovnoma.ts`, `lib/sorovnoma.test.ts`

**Interfaces:**
- Produces:
  - `apiManzil(yol: string): string`
  - `class ApiXatosi { status: number; xabar?: string }`
  - `type SavolTuri`, `type OchiqSavol`, `type OchiqSorovnoma`
  - `type Javob = { optionIds?: string[]; text?: string; rating?: number }`, `type Javoblar = Record<string, Javob>`
  - `type Kontakt = { fullName: string; phone: string }`
  - `faolSorovnoma(): Promise<OchiqSorovnoma | null>`
  - `javobYuborish(id: string, tana: YuborishTanasi): Promise<void>`
  - `tekshir(s: OchiqSorovnoma, javoblar: Javoblar, kontakt: Kontakt): XatoKalitlari` — `Record<string, 'majburiy' | 'ism' | 'telefon'>`, kalit — `questionId`, `'fullName'` yoki `'phone'`
  - `tanaYasash(s, javoblar, kontakt, website: string): YuborishTanasi`

- [ ] **Step 1: `lib/api.ts` — umumiy manzil va xabar**

<!-- file: lib/api.ts -->
```ts
export type DemoMalumot = {
  fullName: string;
  phone: string;
  venueCount?: number;
  city?: string;
  comment?: string;
  /** Honeypot. Odam bo'sh qoldiradi, bot to'ldiradi. */
  website?: string;
};

export class ApiXatosi extends Error {
  /**
   * `xabar` — backendning o'zbekcha `message` i (bo'lsa). Faqat 400 da
   * foydalanuvchiga ko'rsatiladi: u aynan nima noto'g'riligini aytadi.
   */
  constructor(
    readonly status: number,
    readonly xabar?: string,
  ) {
    super(`API ${status}`);
    this.name = 'ApiXatosi';
  }
}

export function apiManzil(yol: string): string {
  const asos = process.env.NEXT_PUBLIC_API_URL;
  if (asos === undefined || asos === '') {
    // Sozlama unutilsa forma jimgina ishlamay turardi. Baland
    // yiqilgani yaxshiroq.
    throw new Error('NEXT_PUBLIC_API_URL sozlanmagan');
  }
  return `${asos}/api/v1${yol}`;
}

/** Xato javobidan backend xabarini oladi; tana JSON bo'lmasa — yo'q. */
export async function xatoOl(javob: Response): Promise<ApiXatosi> {
  let xabar: string | undefined;
  try {
    const tana = (await javob.json()) as { message?: unknown };
    if (typeof tana.message === 'string') xabar = tana.message;
  } catch {
    // JSON emas (masalan proxy sahifasi) — status yetarli.
  }
  return new ApiXatosi(javob.status, xabar);
}

export async function demoYuborish(malumot: DemoMalumot): Promise<void> {
  const javob = await fetch(apiManzil('/public/demo-requests'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(malumot),
  });

  if (!javob.ok) throw new ApiXatosi(javob.status);
}
```

- [ ] **Step 2: `lib/sorovnoma.test.ts` — yiqiladigan test**

<!-- file: lib/sorovnoma.test.ts -->
```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiXatosi } from './api';
import {
  faolSorovnoma,
  javobYuborish,
  tanaYasash,
  tekshir,
  type OchiqSorovnoma,
} from './sorovnoma';

const S: OchiqSorovnoma = {
  id: 's-1',
  title: 'Mijozlar fikri',
  description: null,
  collectContact: true,
  questions: [
    {
      id: 'q-single',
      type: 'SINGLE_CHOICE',
      text: 'Nechta maydon?',
      required: true,
      options: [
        { id: 'o-1', text: '1' },
        { id: 'o-2', text: '2+' },
      ],
    },
    {
      id: 'q-multi',
      type: 'MULTI_CHOICE',
      text: 'Sport turlari',
      required: false,
      options: [
        { id: 'm-1', text: 'Futbol' },
        { id: 'm-2', text: 'Tennis' },
      ],
    },
    { id: 'q-text', type: 'TEXT', text: 'Taklif', required: true, options: [] },
    { id: 'q-baho', type: 'RATING', text: 'Baho', required: true, options: [] },
  ],
};

const KONTAKT = { fullName: 'Alisher Karimov', phone: '93 954 21 11' };

const TOLIQ = {
  'q-single': { optionIds: ['o-2'] },
  'q-text': { text: '  Zo‘r  ' },
  'q-baho': { rating: 4 },
};

describe('tekshir', () => {
  it('to’liq javobda xato yo’q', () => {
    expect(tekshir(S, TOLIQ, KONTAKT)).toEqual({});
  });

  it('majburiy savollar va kontakt', () => {
    expect(
      tekshir(
        S,
        { 'q-text': { text: '   ' }, 'q-single': { optionIds: [] } },
        { fullName: 'Al', phone: '123' },
      ),
    ).toEqual({
      fullName: 'ism',
      phone: 'telefon',
      'q-single': 'majburiy',
      'q-text': 'majburiy',
      'q-baho': 'majburiy',
    });
  });

  it('kontakt so’ralmasa ism va telefon tekshirilmaydi', () => {
    expect(
      tekshir({ ...S, collectContact: false }, TOLIQ, {
        fullName: '',
        phone: '',
      }),
    ).toEqual({});
  });
});

describe('tanaYasash', () => {
  it('bo’sh javoblar tushib qoladi, matn trim, tartib savollar bo’yicha', () => {
    expect(
      tanaYasash(
        S,
        { ...TOLIQ, 'q-multi': { optionIds: [] } },
        KONTAKT,
        '',
      ),
    ).toEqual({
      fullName: 'Alisher Karimov',
      phone: '93 954 21 11',
      website: '',
      answers: [
        { questionId: 'q-single', optionIds: ['o-2'] },
        { questionId: 'q-text', text: 'Zo‘r' },
        { questionId: 'q-baho', rating: 4 },
      ],
    });
  });

  it('kontakt so’ralmasa ism va telefon yuborilmaydi', () => {
    const tana = tanaYasash({ ...S, collectContact: false }, TOLIQ, KONTAKT, '');
    expect(tana).not.toHaveProperty('fullName');
    expect(tana).not.toHaveProperty('phone');
  });
});

describe('fetch', () => {
  beforeEach(() => vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.test'));
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('faolSorovnoma — null ham to’g’ri javob', async () => {
    const f = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ survey: null }),
    });
    vi.stubGlobal('fetch', f);
    await expect(faolSorovnoma()).resolves.toBeNull();
    expect(f.mock.calls[0]![0]).toBe(
      'https://api.test/api/v1/public/surveys/active',
    );
  });

  it('javobYuborish — 400 da backend xabari bilan ApiXatosi', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Javoblar to‘liq emas.' }),
      }),
    );
    const xato = await javobYuborish('s-1', {
      website: '',
      answers: [],
    }).catch((e: unknown) => e);
    expect(xato).toBeInstanceOf(ApiXatosi);
    expect((xato as ApiXatosi).status).toBe(400);
    expect((xato as ApiXatosi).xabar).toBe('Javoblar to‘liq emas.');
  });
});
```

- [ ] **Step 3: Yiqilishini ko'rish**

Run: `npx vitest run lib/sorovnoma.test.ts`
Expected: FAIL — `Failed to resolve import "./sorovnoma"`.

- [ ] **Step 4: `lib/sorovnoma.ts`**

<!-- file: lib/sorovnoma.ts -->
```ts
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
```

- [ ] **Step 5: O'tishini ko'rish**

Run: `npx vitest run lib/sorovnoma.test.ts komponentlar/bloklar/DemoFormasi.test.tsx`
Expected: PASS — yangi 7 test, `DemoFormasi` testlari refaktordan keyin ham yashil.

- [ ] **Step 6: Kommit**

```bash
npm run lint && npx tsc --noEmit
git add lib
git commit -m "feat(sorovnoma): API chaqiruvlari va tekshiruv qoidalari

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 2: Matnlar va forma komponenti

**Files:**
- Modify: `content/types.ts`, `content/uz.ts`, `content/ru.ts`
- Create: `komponentlar/sorovnoma/SavolMaydoni.tsx`
- Create: `komponentlar/sorovnoma/SorovnomaFormasi.tsx`
- Test: `komponentlar/sorovnoma/SorovnomaFormasi.test.tsx`

**Interfaces:**
- Consumes: Task 1 eksportlari.
- Produces: `SorovnomaFormasi({ lang })`; `kontent(lang).sorovnoma`, `kontent(lang).panel.sorovnoma`.

- [ ] **Step 1: Matn tipi — `content/types.ts`**

`panel` ichida `demoTugma: string;` dan keyin:

```ts
    /** Doimiy "So'rovnoma" bandi. */
    sorovnoma: string;
```

`Kontent` oxirida (`forma` bo'limidan keyin):

```ts
  sorovnoma: {
    metaSarlavha: string;
    metaTavsif: string;
    yuklanmoqda: string;
    yoqSarlavha: string;
    yoqIzoh: string;
    boshSahifaga: string;
    yuklashXato: string;
    qaytaUrinish: string;
    ism: Required<FormaMaydoni>;
    telefon: Required<FormaMaydoni>;
    kontaktIzoh: string;
    majburiy: string;
    ixtiyoriy: string;
    birNecha: string;
    bahoPast: string;
    bahoYuqori: string;
    yuborish: string;
    yuborilmoqda: string;
    rahmatSarlavha: string;
    rahmatIzoh: string;
    xato: string;
    kopUrinish: string;
  };
```

- [ ] **Step 2: `content/uz.ts`**

`panel` ichida `demoTugma` dan keyin: `sorovnoma: "So'rovnoma",`

Fayl oxiridagi `forma` bo'limidan keyin:

```ts
  sorovnoma: {
    metaSarlavha: "So'rovnoma — StreetSport",
    metaTavsif: "Fikringiz bizga muhim: bir necha daqiqalik so'rovnoma.",
    yuklanmoqda: 'Yuklanmoqda…',
    yoqSarlavha: "Hozircha faol so'rovnoma yo'q",
    yoqIzoh:
      "Keyinroq qayta kiring — yangi so'rovnoma shu sahifada paydo bo'ladi.",
    boshSahifaga: 'Bosh sahifaga',
    yuklashXato:
      "So'rovnomani yuklab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
    qaytaUrinish: 'Qayta urinish',
    ism: {
      yorliq: 'Ismingiz',
      ozgaYozuv: 'Alisher Karimov',
      xato: 'Ismingizni kiriting (kamida 3 belgi).',
    },
    telefon: {
      yorliq: 'Telefon raqami',
      ozgaYozuv: '+998 90 123 45 67',
      xato: "Raqamni to'liq kiriting. Namuna: +998 90 123 45 67",
    },
    kontaktIzoh: 'Har bir raqamdan bitta javob qabul qilinadi.',
    majburiy: 'Bu savolga javob bering.',
    ixtiyoriy: 'ixtiyoriy',
    birNecha: 'Bir nechta variant tanlash mumkin',
    bahoPast: 'Yomon',
    bahoYuqori: "A'lo",
    yuborish: 'Yuborish',
    yuborilmoqda: 'Yuborilmoqda…',
    rahmatSarlavha: 'Rahmat!',
    rahmatIzoh: 'Javobingiz qabul qilindi.',
    xato: "Yuborib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
    kopUrinish: "Juda ko'p urinish. Bir daqiqadan keyin urinib ko'ring.",
  },
```

- [ ] **Step 3: `content/ru.ts`**

`panel` ichida: `sorovnoma: 'Опрос',`

`forma` bo'limidan keyin:

```ts
  sorovnoma: {
    metaSarlavha: 'Опрос — StreetSport',
    metaTavsif: 'Нам важно ваше мнение: опрос на пару минут.',
    yuklanmoqda: 'Загрузка…',
    yoqSarlavha: 'Сейчас нет активного опроса',
    yoqIzoh: 'Загляните позже — новый опрос появится на этой странице.',
    boshSahifaga: 'На главную',
    yuklashXato:
      'Не удалось загрузить опрос. Проверьте интернет и попробуйте ещё раз.',
    qaytaUrinish: 'Попробовать ещё раз',
    ism: {
      yorliq: 'Ваше имя',
      ozgaYozuv: 'Алишер Каримов',
      xato: 'Укажите имя (минимум 3 символа).',
    },
    telefon: {
      yorliq: 'Номер телефона',
      ozgaYozuv: '+998 90 123 45 67',
      xato: 'Укажите номер полностью. Пример: +998 90 123 45 67',
    },
    kontaktIzoh: 'С одного номера принимается один ответ.',
    majburiy: 'Ответьте на этот вопрос.',
    ixtiyoriy: 'необязательно',
    birNecha: 'Можно выбрать несколько вариантов',
    bahoPast: 'Плохо',
    bahoYuqori: 'Отлично',
    yuborish: 'Отправить',
    yuborilmoqda: 'Отправляем…',
    rahmatSarlavha: 'Спасибо!',
    rahmatIzoh: 'Ваш ответ принят.',
    xato: 'Не удалось отправить. Проверьте интернет и попробуйте ещё раз.',
    kopUrinish: 'Слишком много попыток. Попробуйте через минуту.',
  },
```

Run: `npx tsc --noEmit` — ikkala faylda ham barcha kalitlar borligini
TypeScript tasdiqlaydi. `npx vitest run content` — mavjud kontent testi yashil.

- [ ] **Step 4: Komponent testi (yiqiladigan)**

<!-- file: komponentlar/sorovnoma/SorovnomaFormasi.test.tsx -->
```tsx
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { kontent } from '@/content';
import type { OchiqSorovnoma } from '@/lib/sorovnoma';
import { SorovnomaFormasi } from './SorovnomaFormasi';

const t = kontent('uz').sorovnoma;

const S: OchiqSorovnoma = {
  id: 's-1',
  title: 'Mijozlar fikri',
  description: 'Ikki daqiqa',
  collectContact: false,
  questions: [
    {
      id: 'q-single',
      type: 'SINGLE_CHOICE',
      text: 'Nechta maydon?',
      required: true,
      options: [
        { id: 'o-1', text: 'Bitta' },
        { id: 'o-2', text: 'Ikki va ko‘p' },
      ],
    },
    {
      id: 'q-multi',
      type: 'MULTI_CHOICE',
      text: 'Sport turlari',
      required: false,
      options: [
        { id: 'm-1', text: 'Futbol' },
        { id: 'm-2', text: 'Tennis' },
      ],
    },
    { id: 'q-text', type: 'TEXT', text: 'Taklif', required: false, options: [] },
    { id: 'q-baho', type: 'RATING', text: 'Baho', required: true, options: [] },
  ],
};

type Javob = { ok: boolean; status: number; json: () => Promise<unknown> };
const javob = (status: number, tana: unknown): Javob => ({
  ok: status < 400,
  status,
  json: async () => tana,
});

/** Birinchi chaqiruv — GET active, keyingilari — POST. */
function fetchKetma(...javoblar: Javob[]) {
  const f = vi.fn();
  for (const j of javoblar) f.mockResolvedValueOnce(j);
  vi.stubGlobal('fetch', f);
  return f;
}

describe('SorovnomaFormasi', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.test');
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('faol so’rovnoma yo’q', async () => {
    fetchKetma(javob(200, { survey: null }));
    render(<SorovnomaFormasi lang="uz" />);

    expect(await screen.findByText(t.yoqSarlavha)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: t.boshSahifaga })).toHaveAttribute(
      'href',
      '/uz',
    );
  });

  it('yuklash xatosi — qayta urinish ishlaydi', async () => {
    fetchKetma(javob(500, {}), javob(200, { survey: S }));
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(
      await screen.findByRole('button', { name: t.qaytaUrinish }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Mijozlar fikri' }),
    ).toBeInTheDocument();
  });

  it('to’rtala tur: to’ldiradi va tanani yuboradi', async () => {
    const f = fetchKetma(javob(200, { survey: S }), javob(201, { ok: true }));
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(await screen.findByLabelText('Ikki va ko‘p'));
    await user.click(screen.getByLabelText('Futbol'));
    await user.click(screen.getByLabelText('Tennis'));
    await user.type(screen.getByLabelText('Taklif'), 'Narxi qulay');
    await user.click(
      within(screen.getByRole('group', { name: /Baho/ })).getByRole('button', {
        name: '4',
      }),
    );
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    expect(await screen.findByText(t.rahmatSarlavha)).toBeInTheDocument();
    const [url, sozlama] = f.mock.calls[1]!;
    expect(url).toBe('https://api.test/api/v1/public/surveys/s-1/responses');
    expect(JSON.parse(String((sozlama as RequestInit).body))).toEqual({
      website: '',
      answers: [
        { questionId: 'q-single', optionIds: ['o-2'] },
        { questionId: 'q-multi', optionIds: ['m-1', 'm-2'] },
        { questionId: 'q-text', text: 'Narxi qulay' },
        { questionId: 'q-baho', rating: 4 },
      ],
    });
    // Anonim so'rovnomada kontakt maydonlari umuman chizilmaydi.
    expect(screen.queryByLabelText(t.ism.yorliq)).toBeNull();
  });

  it('majburiy savol javobsiz — yubormaydi, xato ko’rsatadi', async () => {
    const f = fetchKetma(javob(200, { survey: S }));
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(await screen.findByRole('button', { name: t.yuborish }));

    expect(screen.getAllByText(t.majburiy)).toHaveLength(2);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('kontaktli so’rovnoma: ism va telefon so’raladi', async () => {
    fetchKetma(javob(200, { survey: { ...S, collectContact: true } }));
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(await screen.findByLabelText('Bitta'));
    await user.click(
      within(screen.getByRole('group', { name: /Baho/ })).getByRole('button', {
        name: '5',
      }),
    );
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    expect(screen.getByText(t.ism.xato)).toBeInTheDocument();
    expect(screen.getByText(t.telefon.xato)).toBeInTheDocument();
  });

  it('400 — backend xabari, javoblar saqlanib qoladi', async () => {
    fetchKetma(
      javob(200, { survey: S }),
      javob(400, { message: 'Javoblar to‘liq yoki to‘g‘ri emas.' }),
    );
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(await screen.findByLabelText('Bitta'));
    await user.click(
      within(screen.getByRole('group', { name: /Baho/ })).getByRole('button', {
        name: '3',
      }),
    );
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    expect(
      await screen.findByText('Javoblar to‘liq yoki to‘g‘ri emas.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Bitta')).toBeChecked();
  });

  it('yuborilgan so’rovnoma qayta ochilganda — rahmat', async () => {
    window.localStorage.setItem('sorovnoma:s-1', '1');
    fetchKetma(javob(200, { survey: S }));
    render(<SorovnomaFormasi lang="uz" />);

    expect(await screen.findByText(t.rahmatSarlavha)).toBeInTheDocument();
  });

  it('localStorage tashlasa ham forma ishlaydi', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloklangan');
    });
    fetchKetma(javob(200, { survey: S }));
    render(<SorovnomaFormasi lang="uz" />);

    expect(
      await screen.findByRole('heading', { name: 'Mijozlar fikri' }),
    ).toBeInTheDocument();
  });

  it('yuklanmoqda holati e’lon qilinadi', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    render(<SorovnomaFormasi lang="uz" />);
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(t.yuklanmoqda),
    );
  });
});
```

- [ ] **Step 5: Yiqilishini ko'rish**

Run: `npx vitest run komponentlar/sorovnoma`
Expected: FAIL — `Failed to resolve import "./SorovnomaFormasi"`.

- [ ] **Step 6: `SavolMaydoni.tsx`**

<!-- file: komponentlar/sorovnoma/SavolMaydoni.tsx -->
```tsx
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
        {kopTanlov && (
          <p className="text-sm text-matn-songan">{t.birNecha}</p>
        )}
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
```

Eslatma: `fieldset` ning accessible nomi `legend` dan olinadi — testdagi
`getByRole('group', { name: /Baho/ })` shunga tayanadi. `legend`
`float-left` — brauzerlarda `legend` ramka chizig'i ustiga chiqib
qolmasligi uchun.

- [ ] **Step 7: `SorovnomaFormasi.tsx`**

<!-- file: komponentlar/sorovnoma/SorovnomaFormasi.tsx -->
```tsx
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
```

- [ ] **Step 8: O'tishini ko'rish**

Run: `npx vitest run komponentlar/sorovnoma`
Expected: PASS (9 test). `Chiquvchi` motion'dan foydalanadi —
`HarakatProvider` siz ham chiziladi; yiqilsa `bloklar.test.tsx` qanday
render qilishini qaytadan ko'rib, xuddi shunday qil.

- [ ] **Step 9: Kommit**

```bash
npm run lint && npx tsc --noEmit
git add content komponentlar/sorovnoma
git commit -m "feat(sorovnoma): forma komponenti va matnlar

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 3: Sahifa, panel bandi va langarlar

**Files:**
- Create: `app/[lang]/sorovnoma/page.tsx`
- Modify: `komponentlar/Panel.tsx`, `komponentlar/bloklar/Pastki.tsx`
- Test: `komponentlar/Panel.test.tsx`, `komponentlar/bloklar/pastki.test.tsx`

- [ ] **Step 1: Testlar (yiqiladigan)**

<!-- file: komponentlar/Panel.test.tsx -->
```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TILLAR } from '@/lib/til';
import { kontent } from '@/content';
import { Panel } from './Panel';

vi.mock('next/image', () => ({
  default: (p: Record<string, unknown>) => (
    // eslint-disable-next-line
    <img src={String(p.src)} alt={String(p.alt)} />
  ),
}));
vi.mock('next/navigation', () => ({ usePathname: () => '/uz/sorovnoma' }));

describe('Panel', () => {
  it.each(TILLAR)('%s: doimiy “So’rovnoma” bandi', (lang) => {
    render(<Panel lang={lang} />);
    expect(
      screen.getByRole('link', { name: kontent(lang).panel.sorovnoma }),
    ).toHaveAttribute('href', `/${lang}/sorovnoma`);
  });

  it.each(TILLAR)(
    '%s: demo tugmasi boshqa sahifadan ham bosh sahifadagi formaga olib boradi',
    (lang) => {
      render(<Panel lang={lang} />);
      expect(
        screen.getByRole('link', { name: kontent(lang).panel.demoTugma }),
      ).toHaveAttribute('href', `/${lang}#demo`);
    },
  );
});
```

`komponentlar/bloklar/pastki.test.tsx` — `describe` ichiga:

```tsx
  it.each(TILLAR)(
    '%s: bo’lim havolalari boshqa sahifadan ham bosh sahifaga olib boradi',
    (lang) => {
      const t = kontent(lang).pastki;
      render(<Pastki lang={lang} />);
      for (const h of t.havolalar) {
        expect(screen.getByRole('link', { name: h.yorliq })).toHaveAttribute(
          'href',
          `/${lang}${h.langar}`,
        );
      }
    },
  );
```

Run: `npx vitest run komponentlar/Panel.test.tsx komponentlar/bloklar/pastki.test.tsx`
Expected: FAIL — band yo'q, `href` lar `#demo`.

- [ ] **Step 2: `Panel.tsx`**

`TilAlmashtirgich` va `ADMINKA` havolasi orasiga:

```tsx
          <Link
            href={`/${lang}/sorovnoma`}
            className="rounded-tugma px-2 py-1.5 text-sm text-matn-songan transition-colors hover:text-matn sm:px-3"
          >
            {t.sorovnoma}
          </Link>
```

Demo havolasida `href="#demo"` → `` href={`/${lang}#demo`} `` va ustiga izoh:

```tsx
          {/* `#demo` yolg'iz bo'lsa, `/uz/sorovnoma` da hech qayerga
              olib bormaydi — panel endi bir nechta sahifada. */}
```

- [ ] **Step 3: `Pastki.tsx`**

`<a href={h.langar}` → `` <a href={`/${lang}${h.langar}`} `` va izoh:

```tsx
                {/* Pastki qism so'rovnoma sahifasida ham turadi —
                    yolg'iz langar u yerda ishlamaydi. */}
```

- [ ] **Step 4: `app/[lang]/sorovnoma/page.tsx`**

<!-- file: app/[lang]/sorovnoma/page.tsx -->
```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { tilMi } from '@/lib/til';
import { kontent } from '@/content';
import { toliqManzil } from '@/lib/sayt';
import { Panel } from '@/komponentlar/Panel';
import { Pastki } from '@/komponentlar/bloklar/Pastki';
import { SorovnomaFormasi } from '@/komponentlar/sorovnoma/SorovnomaFormasi';

/*
 * Til segmenti ota layoutdan: `generateStaticParams` va
 * `dynamicParams = false` o'sha yerda, shuning uchun bu sahifa ham
 * faqat `/uz/sorovnoma` va `/ru/sorovnoma` sifatida statik quriladi.
 * So'rovnomaning o'zi brauzerda yuklanadi — faollashtirish qayta
 * build talab qilmaydi.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!tilMi(lang)) return {};
  const t = kontent(lang).sorovnoma;

  return {
    title: t.metaSarlavha,
    description: t.metaTavsif,
    // Mazmuni o'zgaruvchan va vaqtinchalik — qidiruvga kerak emas.
    // Metadata sayoz birlashadi: bu `robots` va `alternates` layoutdagini
    // to'liq almashtiradi, `openGraph` esa meros qoladi.
    robots: { index: false, follow: true },
    alternates: {
      canonical: toliqManzil(`/${lang}/sorovnoma`),
      languages: {
        uz: toliqManzil('/uz/sorovnoma'),
        ru: toliqManzil('/ru/sorovnoma'),
      },
    },
  };
}

export default async function SorovnomaSahifasi({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!tilMi(lang)) notFound();

  return (
    <>
      <Panel lang={lang} />
      <main className="min-h-[70vh]">
        <SorovnomaFormasi lang={lang} />
      </main>
      <Pastki lang={lang} />
    </>
  );
}
```

- [ ] **Step 5: O'tishini ko'rish va to'liq tekshiruv**

```bash
npx vitest run komponentlar/Panel.test.tsx komponentlar/bloklar/pastki.test.tsx
npm run lint && npx tsc --noEmit && npm test && npm run build
```

Expected: yashil. `next build` chiqishida `/[lang]/sorovnoma` ikkala til
bilan statik (`●`) sahifa sifatida.

- [ ] **Step 6: Kommit**

```bash
git add app komponentlar
git commit -m "feat(sorovnoma): sahifa, panel bandi va langarlar

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 4: Uchidan-uchiga brauzerda

- [ ] **Step 1:** Backend (`PORT=3001`, alohida test bazasi — foydalanuvchining `stadion` bazasiga YOZILMAYDI), adminka va landing standalone serverini ko'tarish.
- [ ] **Step 2:** Adminkada so'rovnoma yaratish (4 tur, kontakt yoqilgan) → faollashtirish.
- [ ] **Step 3:** Landing `/uz/sorovnoma` 375px kenglikda: panel bir qatorga sig'adi, gorizontal skroll yo'q, inputlar 16px.
- [ ] **Step 4:** To'ldirish → rahmat → adminkada statistika va javob ko'rinadi.
- [ ] **Step 5:** Topilgan nuqsonlar alohida `fix:` kommitlarda.
