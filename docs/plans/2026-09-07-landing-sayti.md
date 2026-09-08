# StreetSport landing — implementatsiya rejasi

> **Agent uchun:** MAJBURIY QO'SHIMCHA KO'NIKMA — bu rejani vazifama-vazifa
> bajarish uchun `superpowers:subagent-driven-development` (tavsiya) yoki
> `superpowers:executing-plans` dan foydalaning. Qadamlar `- [ ]` katakcha
> bilan belgilangan.

**Maqsad:** Stadion egasi havolani ochib mahsulot nima ekanini, kimga
mo'ljallanganini va qanchaga tushishini o'zi o'qiy oladigan, oxirida demo
so'rovi qoldiradigan ikki tilli sayt.

**Arxitektura:** Next.js App Router, `app/[lang]/` segmenti bilan uz/ru.
Sahifa deyarli butunlay Server Component — brauzerga faqat demo formasi va
til almashtirgich JavaScript sifatida boradi. Matnlar tiplashtirilgan TS
fayllarida: bir tilda matn qo'shib ikkinchisida unutilsa, `tsc` buni
qurilish paytida ushlaydi. Forma brauzerdan to'g'ridan-to'g'ri backend
API ga yozadi.

**Stek:** Next.js 16.3.4, React 19.2.8, TypeScript ~6.0.2, Tailwind 4.3.3,
Vitest 4 + Testing Library, oxlint, prettier.

**Spec:** `docs/specs/2026-09-07-landing-design.md`

---

## Global cheklovlar

Bu bo'lim har bir vazifaga tegishli — quyida qayta takrorlanmaydi.

- **Til:** butun kod, izoh va kommit xabari o'zbekcha (lotin). Sayt matni
  o'zbek va rus.
- **Node:** `>=20.9.0` (Next 16 talabi). `package.json` da `engines`
  yoziladi.
- **Brend rangi:** `#5a00db`. Yorug' varianti `#974cff` — faqat matn
  uchun, chunki brend binafshasi quyuq fonda o'qilmaydi. Qiymatlar
  `street-sport-admin-ui/src/shared/theme/tokens.ts` dan olingan.
- **Fon:** quyuq — `#130726` asosiy, `#1b0c36` kartochka, `#2d1a53`
  chegara, `#ffffff` matn, `#a18fc3` so'ngan matn. Ekran suratlari aynan
  shu fonda olingan, shuning uchun ular sahifaga ramkasiz singadi.
- **Shrift:** Space Grotesk (Google Fonts), `next/font` orqali. Zaxira
  ro'yxati SHART.
- **Aloqa:** +998 93 954 21 11 · @streetsportadmin · Toshkent shahri,
  Uchtepa tumani, Nayman MFY · StreetSport MCHJ.
- **Adminka havolasi:** `https://ss-admin.noventer.uz`. API:
  `https://ss-api.noventer.uz`. Domenga ko'chirish — bu rejadan tashqarida.
- **Formatlash:** `prettier --write` (`singleQuote: true`), lint `oxlint`.
- **Har vazifa oxirida:** `npm run lint && npm run typecheck && npm test &&
  npm run build` — to'rttasi ham yashil bo'lishi shart.
- **Kommit xabari** oxirida:
  `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`

---

## Fayl tuzilishi

```
app/
  layout.tsx              ildiz — <html>, shrift, globals.css
  page.tsx                / → /uz ga yo'naltiradi
  globals.css             Tailwind import + @theme brend tokenlari
  sitemap.ts              ikki til uchun
  robots.ts
  [lang]/
    layout.tsx            <html lang>, hreflang, generateStaticParams
    page.tsx              barcha bloklarni ketma-ket chizadi
lib/
  til.ts                  Lang tipi, TILLAR, boshqaTil()
  narx.ts                 tarif jadvali (sof ma'lumot + hisob)
  api.ts                  demoYuborish() — backendga yagona chiqish
  sayt.ts                 saytManzili(), toliqManzil() — sitemap va hreflang
content/
  types.ts                YAGONA manba — kontent shakli
  uz.ts
  ru.ts
  index.ts                kontent(lang) → Kontent
komponentlar/
  Panel.tsx               yuqoridagi sarlavha paneli
  Bolim.tsx               <section> + sarlavha + konteyner
  Kartochka.tsx           quyuq karta
  TilAlmashtirgich.tsx    'use client'
  bloklar/
    Sarlavha.tsx          1-blok
    Muammo.tsx            2-blok
    Imkoniyatlar.tsx      3-blok
    Komissiya.tsx         4-blok
    Rollar.tsx            5-blok
    Narx.tsx              6-blok
    Ishonch.tsx           7-blok
    Qadamlar.tsx          8-blok
    DemoFormasi.tsx       9-blok, 'use client'
    Pastki.tsx            10-blok
public/
  ekranlar/               sotuv-materiallari/ekranlar dan ko'chiriladi
  logo.png
test/
  setup.ts
```

**Nima uchun `komponentlar/` va `content/` `app/` dan tashqarida:** App
Router `app/` ichidagi hamma narsani marshrut deb ko'rmaydi, lekin
aralashtirsak keyingi bosqichda (ochiq bron sayti) marshrutlar orasida
komponent qidirish qiyinlashadi.

---

## Vazifa 1: Loyiha poydevori

**Fayllar:**
- Yaratish: `package.json`, `tsconfig.json`, `next.config.ts`,
  `postcss.config.mjs`, `vitest.config.ts`, `.oxlintrc.json`,
  `.prettierrc`, `.gitignore` (mavjudini to'ldirish)
- Yaratish: `app/layout.tsx`, `app/page.tsx`, `app/globals.css`
- Yaratish: `lib/til.ts`, `test/setup.ts`
- Test: `lib/til.test.ts`

**Interfeyslar:**
- Beradi: `type Lang = 'uz' | 'ru'`, `TILLAR: readonly Lang[]`,
  `STANDART_TIL: Lang`, `boshqaTil(l: Lang): Lang`,
  `tilMi(x: string): x is Lang` — keyingi hamma vazifa shulardan
  foydalanadi.

- [x] **Qadam 1: Loyihani qurish**

Interaktiv sehrgar ATAYLAB ishlatilmaydi — u o'z tuzilmasini
(`src/`, ESLint, misol sahifalar) majburlaydi va biz keyin uni
buzib chiqardik.

```bash
cd /Users/sheroz/Desktop/Projects/StreetSport/street-sport-landing-ui
npm init -y
npm pkg set name=street-sport-landing-ui private=true version=0.0.0
npm pkg set engines.node=">=20.9.0"
npm i next@16.3.4 react@19.2.8 react-dom@19.2.8
npm i -D typescript@~6.0.2 @types/node@^24 @types/react@^19.2 @types/react-dom@^19.2 \
  tailwindcss@4.3.3 @tailwindcss/postcss@4.3.3 \
  vitest@^4.1 @vitejs/plugin-react@^6.1 jsdom@^27 \
  @testing-library/react@^16.3 @testing-library/dom@^10.4 \
  @testing-library/jest-dom@^7 @testing-library/user-event@^14.6 \
  oxlint@^1.79 prettier@^3.9
```

Skriptlar:

```bash
npm pkg set scripts.dev="next dev"
npm pkg set scripts.build="next build"
npm pkg set scripts.start="next start"
npm pkg set scripts.lint="oxlint"
npm pkg set scripts.typecheck="tsc --noEmit"
npm pkg set scripts.test="vitest run"
npm pkg set scripts.format="prettier --write ."
```

- [x] **Qadam 2: Sozlama fayllari**

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "ES2022"],
    "jsx": "preserve",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "incremental": true,
    "skipLibCheck": true,
    "allowJs": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"],
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`noUncheckedIndexedAccess` ATAYLAB yoqilgan: kontent massivlariga indeks
bilan murojaat qilganda TypeScript `undefined` ehtimolini eslatadi. Bu
yerda aynan shu kerak — kontent fayli qisqa qolsa sayt jimgina bo'sh
joy ko'rsatmasin.

`next.config.ts`:

```ts
import type { NextConfig } from 'next';

const config: NextConfig = {
  // Konteynerga faqat kerakli fayllar tushishi uchun (8-vazifa).
  output: 'standalone',
  // Ekran suratlari loyihaning o'zida — tashqi manba yo'q.
  images: { formats: ['image/avif', 'image/webp'] },
};

export default config;
```

`postcss.config.mjs`:

```js
// Tailwind 4 da PostCSS plagini alohida paketda.
export default { plugins: { '@tailwindcss/postcss': {} } };
```

`vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // `vite-tsconfig-paths` o'rniga qo'lda: bitta alias uchun
    // qo'shimcha paket ortiqcha.
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    // Server Component'lar vitest'da chizilmaydi. Biz sof mantiq va
    // mijoz komponentlarini sinaymiz; sahifa butunligini `next build`
    // tekshiradi.
    include: ['**/*.test.ts', '**/*.test.tsx'],
    exclude: ['node_modules', '.next'],
  },
});
```

`test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

`.oxlintrc.json` — adminka bilan bir xil:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

`.prettierrc`:

```json
{ "singleQuote": true }
```

`.gitignore` ga qo'shing:

```
node_modules
.next
next-env.d.ts
.env*.local
```

- [x] **Qadam 3: Yiqiladigan testni yozish**

`lib/til.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { boshqaTil, STANDART_TIL, tilMi, TILLAR } from './til';

describe('til', () => {
  it('ikkita tilni biladi, standarti o`zbekcha', () => {
    expect(TILLAR).toEqual(['uz', 'ru']);
    expect(STANDART_TIL).toBe('uz');
  });

  it('boshqa tilni qaytaradi', () => {
    expect(boshqaTil('uz')).toBe('ru');
    expect(boshqaTil('ru')).toBe('uz');
  });

  it('noma`lum segmentni til deb qabul qilmaydi', () => {
    // Marshrut `/[lang]/` — bu yerga istalgan satr kelishi mumkin.
    // Tekshirilmasa, `/favicon.ico` ham til bo'lib qolardi.
    expect(tilMi('uz')).toBe(true);
    expect(tilMi('en')).toBe(false);
    expect(tilMi('')).toBe(false);
  });
});
```

- [x] **Qadam 4: Test yiqilishini tekshirish**

Ishga tushiring: `npx vitest run lib/til.test.ts`

Kutilgan natija: FAIL — `Failed to resolve import "./til"`.

- [x] **Qadam 5: Minimal implementatsiya**

`lib/til.ts`:

```ts
export const TILLAR = ['uz', 'ru'] as const;

export type Lang = (typeof TILLAR)[number];

/** O'zbekcha standart: auditoriya Toshkentdagi stadion egalari. */
export const STANDART_TIL: Lang = 'uz';

export function tilMi(x: string): x is Lang {
  return (TILLAR as readonly string[]).includes(x);
}

/** Til almashtirgich uchun: ikki tilda "boshqasi" bitta. */
export function boshqaTil(l: Lang): Lang {
  return l === 'uz' ? 'ru' : 'uz';
}
```

- [x] **Qadam 6: Test o'tishini tekshirish**

Ishga tushiring: `npx vitest run lib/til.test.ts`

Kutilgan natija: 3 ta test PASS.

- [x] **Qadam 7: Uslub va ildiz sahifa**

`app/globals.css`:

```css
@import 'tailwindcss';

/*
 * Brend qiymatlari — YAGONA manba. Adminkadagi
 * `src/shared/theme/tokens.ts` dan ko'chirildi; ikkalasi bir xil
 * Figma faylidan keladi.
 *
 * `@theme` Tailwind 4 ning e'lon shakli: bu yerdagi har bir
 * o'zgaruvchi avtomatik ravishda `bg-fon`, `text-brend` kabi
 * sinflarga aylanadi.
 */
@theme {
  --color-fon: #130726;
  --color-fon-karta: #1b0c36;
  --color-chegara: #2d1a53;
  --color-brend: #5a00db;
  /* Faqat MATN uchun: brend binafshasi quyuq fonda o'qilmaydi. */
  --color-brend-yorug: #974cff;
  --color-matn: #ffffff;
  --color-matn-songan: #a18fc3;
  /* Kiritish maydoni foni — fon-kartadan bir pog'ona yorug'roq. */
  --color-fon-input: #2c1c48;
  /* Forma xatosi. Boshqa hech qayerda ishlatilmaydi. */
  --color-xato: #fb2c36;

  --radius-karta: 20px;
  --radius-tugma: 32px;
}

html {
  scroll-behavior: smooth;
  color-scheme: dark;
}

body {
  background: var(--color-fon);
  color: var(--color-matn);
}

/* Harakatni kamaytirishni so'ragan foydalanuvchi uchun. */
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
```

`app/layout.tsx`:

```tsx
import type { ReactNode } from 'react';
import { Space_Grotesk } from 'next/font/google';
import './globals.css';

/*
 * `next/font` shriftni qurilish paytida yuklab, o'z domenimizdan
 * beradi: Google'ga so'rov ketmaydi va matn sakramaydi.
 */
const shrift = Space_Grotesk({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-asosiy',
});

export default function IldizLayout({ children }: { children: ReactNode }) {
  // `lang` atributi `[lang]/layout.tsx` da aniq tilga qo'yiladi.
  // Bu yerda ildiz sifatida o'zbekcha turadi.
  return (
    <html lang="uz" className={shrift.variable}>
      <body className="font-[family-name:var(--font-asosiy)] antialiased">
        {children}
      </body>
    </html>
  );
}
```

`app/page.tsx`:

```tsx
import { redirect } from 'next/navigation';
import { STANDART_TIL } from '@/lib/til';

/*
 * `/` marshruti — faqat yo'naltirgich. Middleware ATAYLAB
 * ishlatilmadi: u har bir so'rovda ishlaydi va statik sahifalarni
 * ham dinamik qilib qo'yardi.
 */
export default function Ildiz() {
  redirect(`/${STANDART_TIL}`);
}
```

- [x] **Qadam 8: Tekshiruv**

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

`npm run dev` va `http://localhost:3000` — `/uz` ga yo'naltirilishi
kerak (hozircha 404 beradi, `[lang]` marshruti 2-vazifada keladi).

- [x] **Qadam 9: Kommit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: Next.js loyihasi va brend uslubi

Interaktiv sehrgar ishlatilmadi — u src/ tuzilmasi va misol
sahifalarni majburlaydi, biz esa ularni darrov o'chirardik.

noUncheckedIndexedAccess yoqildi: kontent massivi qisqa qolsa sayt
jimgina bo'sh joy ko'rsatmasin, TypeScript aytsin.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 2: Ikki til, kontent tizimi va sarlavha paneli

**Fayllar:**
- Yaratish: `content/types.ts`, `content/uz.ts`, `content/ru.ts`,
  `content/index.ts`
- Yaratish: `app/[lang]/layout.tsx`, `app/[lang]/page.tsx`
- Yaratish: `komponentlar/TilAlmashtirgich.tsx`,
  `komponentlar/Panel.tsx`, `komponentlar/Bolim.tsx`
- Ko'chirish: `sotuv-materiallari/ekranlar/logo.png` → `public/logo.png`
- Test: `content/content.test.ts`,
  `komponentlar/TilAlmashtirgich.test.tsx`

**Interfeyslar:**
- Ishlatadi: `Lang`, `TILLAR`, `boshqaTil`, `tilMi` (`lib/til.ts`).
- Beradi: `type Kontent` (`content/types.ts`) — keyingi har bir vazifa
  shu tipga o'z bo'limini QO'SHADI; `kontent(lang: Lang): Kontent`
  (`content/index.ts`); `<Bolim id sarlavha>` va `<Panel lang>`
  komponentlari.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`content/content.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { kontent } from './index';
import { TILLAR } from '@/lib/til';

/**
 * Tuzilma mosligini TypeScript ushlaydi — bir tilda maydon qo'shib
 * ikkinchisida unutilsa `tsc` yiqiladi. Bu test esa tiplar ushlay
 * OLMAYDIGAN narsani tekshiradi: bo'sh satr. `''` ham `string`, ya'ni
 * kompilyator uchun to'g'ri, saytda esa bo'sh joy bo'lib ko'rinardi.
 */
function bosqSatrlar(qiymat: unknown, yol: string[] = []): string[] {
  if (typeof qiymat === 'string') {
    return qiymat.trim() === '' ? [yol.join('.')] : [];
  }
  if (Array.isArray(qiymat)) {
    return qiymat.flatMap((el, i) => bosqSatrlar(el, [...yol, String(i)]));
  }
  if (qiymat !== null && typeof qiymat === 'object') {
    return Object.entries(qiymat).flatMap(([k, v]) =>
      bosqSatrlar(v, [...yol, k]),
    );
  }
  return [];
}

describe('kontent', () => {
  it.each(TILLAR)('%s da bo`sh matn yo`q', (lang) => {
    expect(bosqSatrlar(kontent(lang))).toEqual([]);
  });

  it('har bir til o`z tilida yozilgan', () => {
    // Nusxa-joylashtirishda ruscha fayl o'zbekcha qolib ketishi mumkin
    // va TypeScript buni ko'rmaydi. Kirill harfi eng arzon belgi.
    expect(kontent('ru').meta.title).toMatch(/[А-Яа-я]/);
    expect(kontent('uz').meta.title).not.toMatch(/[А-Яа-я]/);
  });
});
```

`komponentlar/TilAlmashtirgich.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TilAlmashtirgich } from './TilAlmashtirgich';

vi.mock('next/navigation', () => ({
  usePathname: () => '/uz',
}));

describe('TilAlmashtirgich', () => {
  it('boshqa tilga havola beradi', () => {
    render(<TilAlmashtirgich lang="uz" />);
    const havola = screen.getByRole('link', { name: /Русский/i });
    expect(havola).toHaveAttribute('href', '/ru');
    // `hreflang` qidiruv tizimi uchun ham, ekran o'quvchi uchun ham:
    // usiz o'quvchi ruscha matnni o'zbekcha talaffuzda o'qirdi.
    expect(havola).toHaveAttribute('hreflang', 'ru');
  });

  it('yo`lning qolgan qismini saqlaydi', () => {
    // Keyingi bosqichda ochiq bron sayti shu loyihada davom etadi va
    // yo'llar chuqurlashadi. Faqat birinchi segment almashishi kerak.
    vi.resetModules();
    render(<TilAlmashtirgich lang="uz" yol="/uz/stadionlar/5" />);
    expect(screen.getByRole('link', { name: /Русский/i })).toHaveAttribute(
      'href',
      '/ru/stadionlar/5',
    );
  });
});
```

- [x] **Qadam 2: Test yiqilishini tekshirish**

Ishga tushiring: `npx vitest run content komponentlar`

Kutilgan natija: FAIL — modullar topilmaydi.

- [x] **Qadam 3: Kontent tipini yozish**

`content/types.ts`:

```ts
/**
 * Saytdagi HAR BIR matnning yagona manbasi.
 *
 * Nima uchun JSON emas, TS: o'zbekchaga matn qo'shib ruschasini
 * unutilsa, TypeScript buni QURILISH paytida ushlaydi. JSON'da bu
 * jimgina bo'sh joy bo'lib qolardi va biz saytda yarim tarjima
 * ko'rardik.
 *
 * Nima uchun ba'zi joyda `[T, T, T]` (aniq uzunlikdagi kortej):
 * kartochkalar soni dizaynga bog'liq — uchta ustunga to'rtta
 * kartochka kelsa tartib buziladi. Kortej buni ham qurilish paytida
 * ushlaydi.
 *
 * Keyingi vazifalar shu tipga o'z bo'limini qo'shadi.
 */
export type Kontent = {
  meta: {
    title: string;
    description: string;
  };
  panel: {
    /** Logotip yonidagi mahsulot nomi ostidagi qator. */
    tavsif: string;
    demoTugma: string;
    kirish: string;
    boshqaTilNomi: string;
  };
};
```

`content/uz.ts`:

```ts
import type { Kontent } from './types';

export const uz: Kontent = {
  meta: {
    title: 'StreetSport — stadion boshqaruv tizimi',
    description:
      'Maydon, bron, kassa va hisobot — bitta panelda. 5x5 va boshqa ' +
      'sport maydonlari uchun ish quroli.',
  },
  panel: {
    tavsif: 'Stadion boshqaruv tizimi',
    demoTugma: 'Demo ko`rish',
    kirish: 'Kirish',
    boshqaTilNomi: 'Русский',
  },
};
```

`content/ru.ts`:

```ts
import type { Kontent } from './types';

/*
 * Ruscha matn — birinchi qoralama. Foydalanuvchi o'qib tuzatadi:
 * sotuv matni nozik narsa va mashina tarjimasi yakuniy nusxa
 * bo'la olmaydi.
 */
export const ru: Kontent = {
  meta: {
    title: 'StreetSport — система управления стадионом',
    description:
      'Поле, бронь, касса и отчёты — в одной панели. Рабочий ' +
      'инструмент для площадок 5x5 и других видов спорта.',
  },
  panel: {
    tavsif: 'Система управления стадионом',
    demoTugma: 'Посмотреть демо',
    kirish: 'Войти',
    boshqaTilNomi: "O'zbekcha",
  },
};
```

`content/index.ts`:

```ts
import type { Lang } from '@/lib/til';
import type { Kontent } from './types';
import { uz } from './uz';
import { ru } from './ru';

const HAMMASI: Record<Lang, Kontent> = { uz, ru };

export function kontent(lang: Lang): Kontent {
  return HAMMASI[lang];
}

export type { Kontent };
```

- [x] **Qadam 4: Til almashtirgich va panel**

`komponentlar/TilAlmashtirgich.tsx`:

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { boshqaTil, type Lang } from '@/lib/til';
import { kontent } from '@/content';

/**
 * `yol` — faqat test uchun ochilgan teshik. Ishlab chiqarishda
 * `usePathname()` beradi.
 */
export function TilAlmashtirgich({ lang, yol }: { lang: Lang; yol?: string }) {
  const joriyYol = usePathname();
  const boshqa = boshqaTil(lang);

  // Faqat BIRINCHI segment almashadi. Keyingi bosqichda ochiq bron
  // sayti qo'shilganda yo'llar chuqurlashadi va qolgan qismi
  // saqlanishi kerak.
  const segmentlar = (yol ?? joriyYol ?? `/${lang}`).split('/');
  segmentlar[1] = boshqa;
  const yangiYol = segmentlar.join('/');

  return (
    <Link
      href={yangiYol}
      hrefLang={boshqa}
      className="rounded-tugma border border-chegara px-3 py-1.5 text-sm text-matn-songan transition-colors hover:text-matn"
    >
      {kontent(boshqa).panel.boshqaTilNomi}
    </Link>
  );
}
```

`komponentlar/Panel.tsx`:

```tsx
import Image from 'next/image';
import Link from 'next/link';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { TilAlmashtirgich } from './TilAlmashtirgich';

const ADMINKA = 'https://ss-admin.noventer.uz';

export function Panel({ lang }: { lang: Lang }) {
  const t = kontent(lang).panel;

  return (
    <header className="sticky top-0 z-50 border-b border-chegara bg-fon/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href={`/${lang}`} className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="StreetSport"
            width={36}
            height={36}
            className="rounded-lg"
            priority
          />
          <span className="flex flex-col leading-tight">
            <span className="font-semibold">StreetSport</span>
            {/* Tavsif telefonda o'rin egallaydi va sarlavhani siqadi. */}
            <span className="hidden text-xs text-matn-songan sm:block">
              {t.tavsif}
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <TilAlmashtirgich lang={lang} />
          <a
            href={ADMINKA}
            className="hidden rounded-tugma border border-chegara px-3 py-1.5 text-sm text-matn-songan transition-colors hover:text-matn sm:block"
          >
            {t.kirish}
          </a>
          <a
            href="#demo"
            className="rounded-tugma bg-brend px-4 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            {t.demoTugma}
          </a>
        </div>
      </div>
    </header>
  );
}
```

`komponentlar/Bolim.tsx`:

```tsx
import type { ReactNode } from 'react';

/**
 * Har bir blok shu qobiqda turadi: bir xil kenglik, bir xil bo'shliq,
 * bir xil sarlavha uslubi. Aks holda o'nta blok o'nta xil bo'lardi.
 */
export function Bolim({
  id,
  sarlavha,
  izoh,
  children,
}: {
  id?: string;
  sarlavha?: string;
  izoh?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl">
        {sarlavha !== undefined && (
          <h2 className="text-2xl font-bold sm:text-3xl">{sarlavha}</h2>
        )}
        {izoh !== undefined && (
          <p className="mt-3 max-w-3xl text-matn-songan">{izoh}</p>
        )}
        <div className={sarlavha !== undefined ? 'mt-8' : ''}>{children}</div>
      </div>
    </section>
  );
}
```

- [x] **Qadam 5: Marshrutlar**

`app/[lang]/layout.tsx`:

```tsx
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TILLAR, tilMi, type Lang } from '@/lib/til';
import { kontent } from '@/content';

export function generateStaticParams() {
  return TILLAR.map((lang) => ({ lang }));
}

// Ro'yxatdan tashqari segment 404 beradi — `/favicon.ico` yoki
// `/en` til bo'lib qolmasligi uchun.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!tilMi(lang)) return {};
  const t = kontent(lang).meta;
  return { title: t.title, description: t.description };
}

export default async function TilLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!tilMi(lang)) notFound();
  return <TilKontekst lang={lang}>{children}</TilKontekst>;
}

function TilKontekst({ lang, children }: { lang: Lang; children: ReactNode }) {
  // `<html lang>` ildiz layoutda; bu yerda faqat bo'lim darajasida
  // belgilaymiz, chunki App Router ichki layoutdan <html> ni qayta
  // e'lon qilishga ruxsat bermaydi.
  return <div lang={lang}>{children}</div>;
}
```

`app/[lang]/page.tsx`:

```tsx
import { notFound } from 'next/navigation';
import { tilMi } from '@/lib/til';
import { Panel } from '@/komponentlar/Panel';

export default async function Sahifa({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!tilMi(lang)) notFound();

  return (
    <>
      <Panel lang={lang} />
      <main>{/* Bloklar 3–7-vazifalarda qo'shiladi. */}</main>
    </>
  );
}
```

- [x] **Qadam 6: Logotipni ko'chirish**

```bash
mkdir -p public
cp ../sotuv-materiallari/ekranlar/logo.png public/logo.png
```

- [x] **Qadam 7: Test o'tishini tekshirish**

Ishga tushiring: `npx vitest run`

Kutilgan natija: 4 ta yangi test PASS (jami 7).

- [x] **Qadam 8: Tekshiruv**

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

`npm run dev` da tekshiring:
- `/` → `/uz` ga yo'naltiradi
- `/uz` va `/ru` ochiladi, panel ko'rinadi
- Til tugmasi bosilganda ikkinchi tilga o'tadi
- `/en` — 404

- [x] **Qadam 9: Kommit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: ikki til, kontent tizimi va sarlavha paneli

Matnlar JSON emas, tiplashtirilgan TS: bir tilda maydon qo'shib
ikkinchisida unutilsa tsc qurilish paytida yiqiladi.

Tiplar ushlay olmaydigan ikki holat test bilan yopildi — bo'sh satr
va ruscha faylda o'zbekcha qolib ketishi.

dynamicParams = false: aks holda /favicon.ico ham til bo'lib qolardi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 3: Sarlavha, muammo va komissiya bloklari (1, 2, 4)

Bu uch blok — sof matn va bitta surat. Tartib ataylab: **avval og'riq,
keyin farq.** Narx hali ko'rsatilmaydi.

**Fayllar:**
- O'zgartirish: `content/types.ts`, `content/uz.ts`, `content/ru.ts`
- Yaratish: `komponentlar/Kartochka.tsx`,
  `komponentlar/bloklar/Sarlavha.tsx`,
  `komponentlar/bloklar/Muammo.tsx`,
  `komponentlar/bloklar/Komissiya.tsx`
- O'zgartirish: `app/[lang]/page.tsx`
- Ko'chirish: `sotuv-materiallari/ekranlar/` → `public/ekranlar/`
- Test: `komponentlar/bloklar/bloklar.test.tsx`

**Interfeyslar:**
- Ishlatadi: `Bolim`, `kontent`, `Lang`.
- Beradi: `Kontent['sarlavha']`, `Kontent['muammo']`,
  `Kontent['komissiya']` bo'limlari; `<Kartochka>` komponenti.

**Manba:** taqdimotning 1 va 2-sahifasi. Matn noldan yozilmaydi —
qayta joylashtiriladi.

- [x] **Qadam 1: Suratlarni ko'chirish**

```bash
mkdir -p public/ekranlar
cp ../sotuv-materiallari/ekranlar/*.png public/ekranlar/
rm -f public/ekranlar/logo.png   # logo allaqachon public/ da
ls public/ekranlar | wc -l       # 35 bo'lishi kerak
```

- [x] **Qadam 2: Yiqiladigan testni yozish**

`komponentlar/bloklar/bloklar.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TILLAR } from '@/lib/til';
import { kontent } from '@/content';
import { Sarlavha } from './Sarlavha';
import { Muammo } from './Muammo';
import { Komissiya } from './Komissiya';

// `next/image` jsdom da haqiqiy optimizatsiyani talab qiladi.
vi.mock('next/image', () => ({
  default: (p: Record<string, unknown>) => (
    // eslint-disable-next-line
    <img src={String(p.src)} alt={String(p.alt)} />
  ),
}));

describe('Sarlavha bloki', () => {
  it.each(TILLAR)('%s: sarlavha, tugma va uchta kartochka', (lang) => {
    const t = kontent(lang).sarlavha;
    render(<Sarlavha lang={lang} />);

    expect(
      screen.getByRole('heading', { level: 1, name: t.sarlavha }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: t.tugma })).toHaveAttribute(
      'href',
      '#demo',
    );
    // Uchtala kartochka ham chiqishi kerak: ular birinchi ekranda
    // "kim uchun / nima beradi" savoliga javob beradi.
    for (const k of t.kartochkalar) {
      expect(screen.getByText(k.qiymat)).toBeInTheDocument();
    }
  });
});

describe('Muammo bloki', () => {
  it.each(TILLAR)('%s: ikki ustunning hamma bandi chiqadi', (lang) => {
    const t = kontent(lang).muammo;
    render(<Muammo lang={lang} />);

    // Bandlarni `.slice()` bilan qisqartirib qo'yish oson va ko'zga
    // tashlanmaydi — shuning uchun soni tekshiriladi.
    expect(screen.getAllByRole('listitem')).toHaveLength(
      t.hozir.bandlar.length + t.yechim.bandlar.length,
    );
  });
});

describe('Komissiya bloki', () => {
  it.each(TILLAR)('%s: farq formulasi ko`rinadi', (lang) => {
    const t = kontent(lang).komissiya;
    render(<Komissiya lang={lang} />);
    expect(screen.getByText(t.formula)).toBeInTheDocument();
  });
});
```

- [x] **Qadam 3: Test yiqilishini tekshirish**

Ishga tushiring: `npx vitest run bloklar`

Kutilgan natija: FAIL — komponentlar mavjud emas.

- [x] **Qadam 4: Kontent tipini kengaytirish**

`content/types.ts` ga `panel` dan keyin qo'shing:

```ts
  sarlavha: {
    yorliq: string;
    sarlavha: string;
    tavsif: string;
    tugma: string;
    belgi: string;
    /** Aynan uchta: birinchi ekranda uch ustunga joylashadi. */
    kartochkalar: [KichikKartochka, KichikKartochka, KichikKartochka];
    suratAlt: string;
  };
  muammo: {
    sarlavha: string;
    hozir: { sarlavha: string; bandlar: string[] };
    yechim: { sarlavha: string; bandlar: string[] };
  };
  komissiya: {
    sarlavha: string;
    matn: string;
    formula: string;
  };
```

Va fayl boshiga:

```ts
export type KichikKartochka = {
  /** Ustidagi kichik yozuv: "Kim uchun". */
  yorliq: string;
  /** Yirik javob: "Stadion egalari". */
  qiymat: string;
  izoh: string;
};
```

- [x] **Qadam 5: O'zbekcha matn**

`content/uz.ts` ga qo'shing (taqdimot 1 va 2-sahifa):

```ts
  sarlavha: {
    yorliq: 'Stadion boshqaruv tizimi',
    sarlavha: 'Maydon, bron, kassa va hisobot — bitta panelda',
    tavsif:
      '5x5 va boshqa sport maydonlari uchun ish quroli. Excel, WhatsApp ' +
      "va qog`oz daftar o`rniga: kalendar, to`lov, smena, xodimlar va " +
      'tushum hisoboti.',
    tugma: 'Demo ko`rish',
    belgi: "O`zbekiston · Toshkent vaqti · so`m",
    kartochkalar: [
      {
        yorliq: 'Kim uchun',
        qiymat: 'Stadion egalari',
        izoh: 'Bitta yoki bir nechta maydon. Tarmoq ham, bitta arena ham.',
      },
      {
        yorliq: 'Kim ishlatadi',
        qiymat: '4 ta rol',
        izoh:
          'Platforma, direktor, menejer, administrator — har biri o`z ' +
          'ishini qiladi.',
      },
      {
        yorliq: 'Natija',
        qiymat: 'Ikki marta bron yo`q',
        izoh: "Vaqt to`qnashuvi bazada to`siladi. Pul va izlar yo`qolmaydi.",
      },
    ],
    suratAlt: 'StreetSport kalendari — kunlik bronlar panjarasi',
  },
  muammo: {
    sarlavha: 'Muammo va yechim',
    hozir: {
      sarlavha: 'Hozir qanday ishlaydi',
      bandlar: [
        'Bronlar WhatsApp va daftar orqali ketadi — bir soat ikki marta beriladi.',
        'Tungi tarif, dam olish kuni, chegirma — hisoblash qo`lda.',
        'Naqd kassa smenada yo`qoladi: kim oldi, qancha qoldi — noma`lum.',
        'Direktor tushumni kechqurun so`raydi, administrator esa yoddan aytadi.',
      ],
    },
    yechim: {
      sarlavha: 'StreetSport nima beradi',
      bandlar: [
        'Kunlik kalendar: bo`sh va band soatlar ko`rinadi, bron bir bosishda.',
        'Narx qoidalari: bazaviy, tungi, dam olish — tizim o`zi hisoblaydi.',
        'Kassa smenasi: ochish, naqd qabul, yopish, farq — hammasi jurnalda.',
        'Hisobot: bugun / hafta / oy tushumi, bandlik, qarzdorlar, xodim.',
      ],
    },
  },
  komissiya: {
    sarlavha: 'Biz komissiya olmaymiz',
    matn:
      'Bozordagi boshqa yechimlar — marketplace: ular mijoz keltiradi va ' +
      'har bir brondan foiz ushlaydi. StreetSport boshqa narsa qiladi. U ' +
      'sizning ichki ishingizni yuritadi: kassa, smena, xodim ruxsati, ' +
      'hisobot va audit izi.',
    formula:
      'Biz sizning mijozingizni o`zimizga olmaymiz va bronlardan foiz ' +
      'ushlamaymiz. Biz sizning ichki ishingizni yuritamiz.',
  },
```

- [x] **Qadam 6: Ruscha matn**

`content/ru.ts` ga qo'shing:

```ts
  sarlavha: {
    yorliq: 'Система управления стадионом',
    sarlavha: 'Поле, бронь, касса и отчёты — в одной панели',
    tavsif:
      'Рабочий инструмент для площадок 5x5 и других видов спорта. ' +
      'Вместо Excel, WhatsApp и бумажной тетради: календарь, оплата, ' +
      'смена, сотрудники и отчёт по выручке.',
    tugma: 'Посмотреть демо',
    belgi: 'Узбекистан · ташкентское время · сум',
    kartochkalar: [
      {
        yorliq: 'Для кого',
        qiymat: 'Владельцы стадионов',
        izoh: 'Одно поле или сеть. И одна арена, и несколько.',
      },
      {
        yorliq: 'Кто работает',
        qiymat: '4 роли',
        izoh:
          'Платформа, директор, менеджер, администратор — у каждого ' +
          'своя работа.',
      },
      {
        yorliq: 'Результат',
        qiymat: 'Нет двойных броней',
        izoh: 'Пересечение времени блокируется в базе. Деньги и следы не теряются.',
      },
    ],
    suratAlt: 'Календарь StreetSport — сетка броней на день',
  },
  muammo: {
    sarlavha: 'Проблема и решение',
    hozir: {
      sarlavha: 'Как это работает сейчас',
      bandlar: [
        'Брони идут через WhatsApp и тетрадь — один час отдают дважды.',
        'Ночной тариф, выходной, скидка — считаются вручную.',
        'Наличные теряются в смене: кто взял, сколько осталось — неизвестно.',
        'Директор спрашивает выручку вечером, администратор отвечает по памяти.',
      ],
    },
    yechim: {
      sarlavha: 'Что даёт StreetSport',
      bandlar: [
        'Дневной календарь: видно свободные и занятые часы, бронь в один клик.',
        'Правила цен: базовый, ночной, выходной — система считает сама.',
        'Кассовая смена: открытие, приём наличных, закрытие, расхождение — всё в журнале.',
        'Отчёты: выручка за день / неделю / месяц, загрузка, должники, сотрудники.',
      ],
    },
  },
  komissiya: {
    sarlavha: 'Мы не берём комиссию',
    matn:
      'Другие решения на рынке — маркетплейсы: они приводят клиента и ' +
      'удерживают процент с каждой брони. StreetSport делает другое. Он ' +
      'ведёт вашу внутреннюю работу: кассу, смены, права сотрудников, ' +
      'отчёты и след изменений.',
    formula:
      'Мы не забираем вашего клиента и не берём процент с броней. Мы ' +
      'ведём вашу внутреннюю работу.',
  },
```

- [x] **Qadam 7: Komponentlarni yozish**

`komponentlar/Kartochka.tsx`:

```tsx
import type { ReactNode } from 'react';

export function Kartochka({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-karta border border-chegara bg-fon-karta p-5 ${className}`}
    >
      {children}
    </div>
  );
}
```

`komponentlar/bloklar/Sarlavha.tsx`:

```tsx
import Image from 'next/image';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Kartochka } from '../Kartochka';

export function Sarlavha({ lang }: { lang: Lang }) {
  const t = kontent(lang).sarlavha;

  return (
    <section className="px-4 pt-12 pb-14 sm:pt-20 sm:pb-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-brend-yorug">{t.yorliq}</p>
        <h1 className="mt-3 max-w-3xl text-3xl leading-tight font-bold sm:text-5xl">
          {t.sarlavha}
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-matn-songan">{t.tavsif}</p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#demo"
            className="rounded-tugma bg-brend px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
          >
            {t.tugma}
          </a>
          <span className="rounded-tugma border border-chegara px-4 py-2 text-sm text-matn-songan">
            {t.belgi}
          </span>
        </div>

        {/*
          `priority` — bu surat birinchi ekranda va sahifa tezligining
          asosiy o'lchovi (LCP) aynan shu bo'ladi.
        */}
        <div className="mt-12 overflow-hidden rounded-karta border border-chegara">
          <Image
            src="/ekranlar/04-kalendar.png"
            alt={t.suratAlt}
            width={2880}
            height={1800}
            priority
            sizes="(max-width: 1152px) 100vw, 1152px"
            className="w-full"
          />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {t.kartochkalar.map((k) => (
            <Kartochka key={k.yorliq}>
              <p className="text-sm text-matn-songan">{k.yorliq}</p>
              <p className="mt-1 font-semibold">{k.qiymat}</p>
              <p className="mt-2 text-sm text-matn-songan">{k.izoh}</p>
            </Kartochka>
          ))}
        </div>
      </div>
    </section>
  );
}
```

`komponentlar/bloklar/Muammo.tsx`:

```tsx
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Bolim } from '../Bolim';
import { Kartochka } from '../Kartochka';

export function Muammo({ lang }: { lang: Lang }) {
  const t = kontent(lang).muammo;

  return (
    <Bolim id="muammo" sarlavha={t.sarlavha}>
      <div className="grid gap-4 md:grid-cols-2">
        {[t.hozir, t.yechim].map((ustun, i) => (
          <Kartochka key={ustun.sarlavha}>
            <h3 className="font-semibold">{ustun.sarlavha}</h3>
            <ul className="mt-4 space-y-3">
              {ustun.bandlar.map((band) => (
                <li key={band} className="flex gap-3 text-sm text-matn-songan">
                  {/*
                    Belgi rangi ustunni ajratadi: chap tomon muammo,
                    o'ng tomon yechim. Matnning o'zi buni aytmaydi.
                  */}
                  <span
                    aria-hidden
                    className={
                      i === 0 ? 'text-matn-songan' : 'text-brend-yorug'
                    }
                  >
                    {i === 0 ? '·' : '✓'}
                  </span>
                  <span>{band}</span>
                </li>
              ))}
            </ul>
          </Kartochka>
        ))}
      </div>
    </Bolim>
  );
}
```

`komponentlar/bloklar/Komissiya.tsx`:

```tsx
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Bolim } from '../Bolim';

export function Komissiya({ lang }: { lang: Lang }) {
  const t = kontent(lang).komissiya;

  return (
    <Bolim id="komissiya" sarlavha={t.sarlavha}>
      <p className="max-w-3xl text-matn-songan">{t.matn}</p>
      {/*
        Formula ALOHIDA ajratilgan: mijoz bizni marketplace bilan
        solishtirganda javob shu bir jumla bo'ladi.
      */}
      <blockquote className="mt-6 max-w-3xl rounded-karta border-l-4 border-brend bg-fon-karta p-5 text-lg">
        {t.formula}
      </blockquote>
    </Bolim>
  );
}
```

- [x] **Qadam 8: Sahifaga ulash**

`app/[lang]/page.tsx` dagi `<main>` ni yangilang:

```tsx
      <main>
        <Sarlavha lang={lang} />
        <Muammo lang={lang} />
        <Komissiya lang={lang} />
      </main>
```

va yuqoriga import qo'shing:

```tsx
import { Sarlavha } from '@/komponentlar/bloklar/Sarlavha';
import { Muammo } from '@/komponentlar/bloklar/Muammo';
import { Komissiya } from '@/komponentlar/bloklar/Komissiya';
```

- [x] **Qadam 9: Test o'tishini tekshirish**

Ishga tushiring: `npx vitest run`

Kutilgan natija: 6 ta yangi test PASS (jami 13).

- [x] **Qadam 10: Tekshiruv**

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

`npm run dev` da 390px kenglikda ham tekshiring: gorizontal aylanish
bo'lmasligi kerak.

- [x] **Qadam 11: Kommit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: sarlavha, muammo va komissiya bloklari

Matn taqdimotning 1 va 2-sahifasidan qayta joylashtirildi.

Komissiya bloki ataylab narxdan OLDIN: mijoz raqamni ko'rgunicha
bizni marketplace bilan solishtirib bo'ladi va javob topmasdi.

Bandlar sonini test tekshiradi — ro'yxatni .slice() bilan
qisqartirib qo'yish oson va ko'zga tashlanmaydi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 4: Imkoniyatlar va rollar (3, 5)

**Fayllar:**
- O'zgartirish: `content/types.ts`, `content/uz.ts`, `content/ru.ts`
- Yaratish: `komponentlar/bloklar/Imkoniyatlar.tsx`,
  `komponentlar/bloklar/Rollar.tsx`
- O'zgartirish: `app/[lang]/page.tsx`,
  `komponentlar/bloklar/bloklar.test.tsx`

**Interfeyslar:**
- Ishlatadi: `Bolim`, `Kartochka`, `kontent`, `Lang`.
- Beradi: `Kontent['imkoniyatlar']`, `Kontent['rollar']`.

**Manba:** taqdimotning 2-sahifasi ("Mahsulot qamrovi") va
16-sahifasi ("Rollar: kim nima qila oladi"). Suratlar
`public/ekranlar/` da (3-vazifada ko'chirilgan).

- [x] **Qadam 1: Yiqiladigan testni yozish**

`komponentlar/bloklar/bloklar.test.tsx` oxiriga qo'shing va yuqoridagi
import ro'yxatini yangilang:

```tsx
describe('Imkoniyatlar bloki', () => {
  it.each(TILLAR)('%s: oltita kartochka va har birida surat', (lang) => {
    const t = kontent(lang).imkoniyatlar;
    render(<Imkoniyatlar lang={lang} />);

    for (const k of t.kartochkalar) {
      expect(
        screen.getByRole('heading', { level: 3, name: k.sarlavha }),
      ).toBeInTheDocument();
    }
    // Har bir kartochkada bitta surat. `alt` bo'sh qolsa ekran
    // o'quvchi "rasm" deb o'qiydi va foydalanuvchi nima borligini
    // bilmaydi.
    const suratlar = screen.getAllByRole('img');
    expect(suratlar).toHaveLength(6);
    for (const s of suratlar) {
      expect(s).toHaveAccessibleName();
    }
  });
});

describe('Rollar bloki', () => {
  it.each(TILLAR)('%s: to`rt rol va cheklovlari', (lang) => {
    const t = kontent(lang).rollar;
    render(<Rollar lang={lang} />);

    expect(t.rollar).toHaveLength(4);
    for (const r of t.rollar) {
      expect(screen.getByText(r.nom)).toBeInTheDocument();
      expect(screen.getByText(r.qamrov)).toBeInTheDocument();
    }
  });

  it.each(TILLAR)('%s: "qila olmaydi" ro`yxati ko`rsatiladi', (lang) => {
    // Sotuvda eng ko'p so'raladigan savol — "administrator narxni
    // o'zgartira oladimi?". Javob ko'rinib turishi kerak.
    const t = kontent(lang).rollar;
    render(<Rollar lang={lang} />);

    const cheklovli = t.rollar.filter((r) => r.qilaOlmaydi !== undefined);
    expect(cheklovli.length).toBeGreaterThan(0);
    for (const r of cheklovli) {
      expect(screen.getByText(r.qilaOlmaydi!)).toBeInTheDocument();
    }
  });
});
```

Import qatorini yangilang:

```tsx
import { Imkoniyatlar } from './Imkoniyatlar';
import { Rollar } from './Rollar';
```

- [x] **Qadam 2: Test yiqilishini tekshirish**

Ishga tushiring: `npx vitest run bloklar`

Kutilgan natija: FAIL — `Imkoniyatlar` va `Rollar` topilmaydi.

- [x] **Qadam 3: Kontent tipini kengaytirish**

`content/types.ts` ga qo'shing:

```ts
export type ImkoniyatKartochkasi = {
  sarlavha: string;
  matn: string;
  /** `public/ekranlar/` ichidagi fayl nomi. */
  surat: string;
  suratAlt: string;
};

export type Rol = {
  nom: string;
  /** Rol nimani ko'radi: "Barcha stadionlar, barcha pul". */
  qamrov: string;
  bandlar: string[];
  /** Chegara. Platforma xodimida bu maydon yo'q — u mijoz ishiga
   *  umuman kirmaydi va buni `qamrov` aytadi. */
  qilaOlmaydi?: string;
};
```

va `Kontent` ichiga:

```ts
  imkoniyatlar: {
    sarlavha: string;
    izoh: string;
    /** Aynan oltita: uch ustunga ikki qator bo'lib joylashadi. */
    kartochkalar: [
      ImkoniyatKartochkasi,
      ImkoniyatKartochkasi,
      ImkoniyatKartochkasi,
      ImkoniyatKartochkasi,
      ImkoniyatKartochkasi,
      ImkoniyatKartochkasi,
    ];
  };
  rollar: {
    sarlavha: string;
    izoh: string;
    /** Aynan to'rtta — tizimdagi rollar soni. */
    rollar: [Rol, Rol, Rol, Rol];
    qilaOlmaydiYorligi: string;
  };
```

- [x] **Qadam 4: O'zbekcha matn**

`content/uz.ts` ga qo'shing:

```ts
  imkoniyatlar: {
    sarlavha: 'Mahsulot qamrovi',
    izoh: "Suratlar mahsulot interfeysidan. Ma'lumotlar namunaviy.",
    kartochkalar: [
      {
        sarlavha: 'Bron va kalendar',
        matn:
          "Kunlik panjara, ko`chirish, bekor qilish, o`yin natijasi, " +
          'takrorlanuvchi seriya.',
        surat: '04-kalendar.png',
        suratAlt: 'Kunlik bronlar panjarasi',
      },
      {
        sarlavha: 'Stadion va narx',
        matn:
          'Ish vaqti, foto, vaqtincha yopish, bazaviy va tungi tarif, ' +
          'arxivlash.',
        surat: '10-stadion-narxlar-k.png',
        suratAlt: 'Stadion narx qoidalari ro`yxati',
      },
      {
        sarlavha: 'Kassa va smena',
        matn:
          "Naqd / karta / o`tkazma, qaytarish, ochiq smena, kassa farqi.",
        surat: '13-smena-k.png',
        suratAlt: 'Ochiq smena va kassa hisobi',
      },
      {
        sarlavha: 'Hisobot',
        matn: 'Tushum, bandlik, bekor qilish, xodim ishi. CSV eksport.',
        surat: '14-hisobot-tushum.png',
        suratAlt: 'Tushum hisoboti grafigi',
      },
      {
        sarlavha: 'Jamoa va rollar',
        matn: "Xodim qo`shish, rol, stadionga biriktirish, hisobni bloklash.",
        surat: '21-xodimlar.png',
        suratAlt: 'Xodimlar ro`yxati va rollari',
      },
      {
        sarlavha: 'Audit jurnali',
        matn:
          "Har bir o`zgarish yozuvda: kim, qachon, nimani o`zgartirdi.",
        surat: '20-audit-k.png',
        suratAlt: 'Audit jurnali yozuvlari',
      },
    ],
  },
  rollar: {
    sarlavha: 'Kim nima qila oladi',
    izoh:
      'Qaror lavozim nomiga emas, ruxsatga qarab. Ekranda ko`rinadigan ' +
      'tugma ishlaydi; ruxsat yo`q bo`lsa tugma umuman chiqmaydi.',
    rollar: [
      {
        nom: 'Direktor — tashkilot egasi',
        qamrov: 'Barcha stadionlar, barcha pul, barcha xodim.',
        bandlar: [
          'Tashkilot sozlamasi, obuna holati, kassa farqi chegarasi.',
          "Menejer va administrator qo`shadi, rolini o`zgartiradi, bloklaydi.",
          'Stadion ochadi, arxivlaydi, ish vaqti va narx qoidasini belgilaydi.',
          "Chegirma, o`tmishdagi bron, to`lov qaytarish.",
          'Tushum, bandlik, qarzdor, xodim hisoboti. Audit jurnali. CSV.',
        ],
      },
      {
        nom: 'Menejer — operatsiya rahbari',
        qamrov: "Kunlik ish va stadionlar. Moliyaviy yig`ma va audit yo`q.",
        bandlar: [
          'Administrator qo`shadi va stadionga biriktiradi.',
          'Stadion ochadi, arxivlaydi, ish vaqti, narx, chegirma.',
          "Bron, seriya, to`lov, qaytarish, qora ro`yxat — to`liq.",
          'Bandlik, qarzdorlar, bekor qilish hisoboti. Eksport.',
        ],
        qilaOlmaydi:
          'Tashkilot sozlamasi, tushum va xodim hisoboti, audit, boshqa ' +
          'menejer yoki direktor.',
      },
      {
        nom: 'Administrator — maydon operatori',
        qamrov:
          "Faqat o`ziga biriktirilgan stadionlar. Boshqa maydon umuman " +
          "ko`rinmaydi.",
        bandlar: [
          "Bron yaratadi, ko`chiradi, bekor qiladi; to`lov qabul qiladi.",
          "Mijoz kartochkasi, o`z smenasi, qarzdorlar ro`yxati.",
          'Stadion profili, foto, vaqtincha yopish. Narxni ko`radi.',
        ],
        qilaOlmaydi:
          "Narx o`zgartirish, chegirma, to`lov qaytarish, o`tmishdagi " +
          "bron, xodimlar, audit, tushum, boshqa odamning smenasi.",
      },
      {
        nom: 'Platforma xodimi — StreetSport jamoasi',
        qamrov:
          "Mijozning bronlari, kassasi va tushumiga kira olmaydi. Bu ataylab.",
        bandlar: [
          'Yangi tashkilot ochadi, birinchi direktor va vaqtinchalik parol beradi.',
          'Obuna muddati, bloklash va blokdan chiqarish.',
          "Barcha tashkilot va stadionlar katalogini ko`radi (faqat o`qish).",
        ],
      },
    ],
    qilaOlmaydiYorligi: 'Qila olmaydi:',
  },
```

- [x] **Qadam 5: Ruscha matn**

`content/ru.ts` ga qo'shing:

```ts
  imkoniyatlar: {
    sarlavha: 'Что входит в продукт',
    izoh: 'Скриншоты из интерфейса продукта. Данные демонстрационные.',
    kartochkalar: [
      {
        sarlavha: 'Брони и календарь',
        matn:
          'Дневная сетка, перенос, отмена, счёт игры, повторяющиеся серии.',
        surat: '04-kalendar.png',
        suratAlt: 'Дневная сетка броней',
      },
      {
        sarlavha: 'Стадион и цены',
        matn:
          'Часы работы, фото, временное закрытие, базовый и ночной ' +
          'тариф, архив.',
        surat: '10-stadion-narxlar-k.png',
        suratAlt: 'Список правил ценообразования',
      },
      {
        sarlavha: 'Касса и смена',
        matn:
          'Наличные / карта / перевод, возврат, открытая смена, ' +
          'расхождение по кассе.',
        surat: '13-smena-k.png',
        suratAlt: 'Открытая смена и касса',
      },
      {
        sarlavha: 'Отчёты',
        matn: 'Выручка, загрузка, отмены, работа сотрудников. Экспорт в CSV.',
        surat: '14-hisobot-tushum.png',
        suratAlt: 'График выручки',
      },
      {
        sarlavha: 'Команда и роли',
        matn:
          'Добавление сотрудника, роль, привязка к стадиону, блокировка ' +
          'аккаунта.',
        surat: '21-xodimlar.png',
        suratAlt: 'Список сотрудников и ролей',
      },
      {
        sarlavha: 'Журнал изменений',
        matn: 'Каждое изменение записано: кто, когда и что изменил.',
        surat: '20-audit-k.png',
        suratAlt: 'Записи журнала изменений',
      },
    ],
  },
  rollar: {
    sarlavha: 'Кто что может',
    izoh:
      'Решает не название должности, а право доступа. Кнопка на экране ' +
      'работает; если права нет — кнопки просто нет.',
    rollar: [
      {
        nom: 'Директор — владелец организации',
        qamrov: 'Все стадионы, все деньги, все сотрудники.',
        bandlar: [
          'Настройки организации, статус подписки, лимит расхождения по кассе.',
          'Добавляет менеджеров и администраторов, меняет роли, блокирует.',
          'Открывает и архивирует стадионы, задаёт часы работы и цены.',
          'Скидки, брони задним числом, возврат оплаты.',
          'Отчёты по выручке, загрузке, должникам, сотрудникам. Журнал. CSV.',
        ],
      },
      {
        nom: 'Менеджер — руководитель операций',
        qamrov: 'Ежедневная работа и стадионы. Без финансовых сводок и журнала.',
        bandlar: [
          'Добавляет администраторов и привязывает их к стадионам.',
          'Открывает и архивирует стадионы, часы работы, цены, скидки.',
          'Брони, серии, оплаты, возвраты, чёрный список — полностью.',
          'Отчёты по загрузке, должникам, отменам. Экспорт.',
        ],
        qilaOlmaydi:
          'Настройки организации, отчёты по выручке и сотрудникам, журнал ' +
          'изменений, другие менеджеры и директора.',
      },
      {
        nom: 'Администратор — оператор площадки',
        qamrov:
          'Только привязанные стадионы. Другие площадки не видны вообще.',
        bandlar: [
          'Создаёт, переносит и отменяет брони; принимает оплату.',
          'Карточка клиента, своя смена, список должников.',
          'Профиль стадиона, фото, временное закрытие. Видит цены.',
        ],
        qilaOlmaydi:
          'Менять цены, давать скидки, возвращать оплату, бронировать ' +
          'задним числом, сотрудники, журнал, выручка, чужая смена.',
      },
      {
        nom: 'Сотрудник платформы — команда StreetSport',
        qamrov: 'Не имеет доступа к броням, кассе и выручке клиента. Это намеренно.',
        bandlar: [
          'Создаёт организацию, первого директора и временный пароль.',
          'Срок подписки, блокировка и разблокировка.',
          'Видит каталог всех организаций и стадионов (только чтение).',
        ],
      },
    ],
    qilaOlmaydiYorligi: 'Не может:',
  },
```

- [x] **Qadam 6: Komponentlarni yozish**

`komponentlar/bloklar/Imkoniyatlar.tsx`:

```tsx
import Image from 'next/image';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Bolim } from '../Bolim';

export function Imkoniyatlar({ lang }: { lang: Lang }) {
  const t = kontent(lang).imkoniyatlar;

  return (
    <Bolim id="imkoniyatlar" sarlavha={t.sarlavha} izoh={t.izoh}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
      </div>
    </Bolim>
  );
}
```

`komponentlar/bloklar/Rollar.tsx`:

```tsx
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Bolim } from '../Bolim';

export function Rollar({ lang }: { lang: Lang }) {
  const t = kontent(lang).rollar;

  return (
    <Bolim id="rollar" sarlavha={t.sarlavha} izoh={t.izoh}>
      <div className="grid gap-4 lg:grid-cols-2">
        {t.rollar.map((rol) => (
          <article
            key={rol.nom}
            className="rounded-karta border border-chegara bg-fon-karta p-5"
          >
            {/* Yuqoridagi binafsha chiziq rolni ajratib turadi. */}
            <div
              aria-hidden
              className="mb-4 h-1 w-12 rounded-full bg-brend"
            />
            <h3 className="font-semibold">{rol.nom}</h3>
            <p className="mt-1 text-sm text-matn-songan">{rol.qamrov}</p>
            <ul className="mt-4 space-y-2">
              {rol.bandlar.map((band) => (
                <li key={band} className="flex gap-2 text-sm text-matn-songan">
                  <span aria-hidden className="text-brend-yorug">
                    ·
                  </span>
                  <span>{band}</span>
                </li>
              ))}
            </ul>
            {rol.qilaOlmaydi !== undefined && (
              <p className="mt-4 border-t border-chegara pt-4 text-sm text-matn-songan">
                <span className="font-semibold text-matn">
                  {t.qilaOlmaydiYorligi}
                </span>{' '}
                {rol.qilaOlmaydi}
              </p>
            )}
          </article>
        ))}
      </div>
    </Bolim>
  );
}
```

- [x] **Qadam 7: Sahifaga ulash**

`app/[lang]/page.tsx` da tartib: `Sarlavha`, `Muammo`,
`Imkoniyatlar`, `Komissiya`, `Rollar`.

Ya'ni `<main>` shunday bo'ladi:

```tsx
      <main>
        <Sarlavha lang={lang} />
        <Muammo lang={lang} />
        <Imkoniyatlar lang={lang} />
        <Komissiya lang={lang} />
        <Rollar lang={lang} />
      </main>
```

Imkoniyatlar komissiyadan OLDIN: mijoz avval mahsulotni ko'radi,
keyin "nega marketplace emas" degan javobni oladi.

- [x] **Qadam 8: Test o'tishini tekshirish**

Ishga tushiring: `npx vitest run`

Kutilgan natija: 6 ta yangi test PASS (jami 19).

- [x] **Qadam 9: Tekshiruv**

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

`npm run dev` da: oltita kartochka suratlari yuklanishi va
kartochkalar bir xil bo'yda bo'lishi kerak.

- [x] **Qadam 10: Kommit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: imkoniyatlar va rollar bloklari

Matn taqdimotning 2 va 16-sahifasidan. Suratlar mahsulotning o'z
interfeysidan — quyuq fonda olingani uchun sahifaga ramkasiz singadi.

Suratlar `fill` va belgilangan nisbat bilan: asl balandliklari
1520–2000px orasida va aniq o'lcham bersak kartochkalar turli
bo'yda bo'lardi.

"Qila olmaydi" ro'yxati alohida ko'rsatilgan — sotuvda eng ko'p
so'raladigan savol aynan shu.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 5: Narx, ishonch va qadamlar (6, 7, 8)

**Fayllar:**
- Yaratish: `lib/narx.ts`
- O'zgartirish: `content/types.ts`, `content/uz.ts`, `content/ru.ts`
- Yaratish: `komponentlar/bloklar/Narx.tsx`,
  `komponentlar/bloklar/Ishonch.tsx`,
  `komponentlar/bloklar/Qadamlar.tsx`
- O'zgartirish: `app/[lang]/page.tsx`,
  `komponentlar/bloklar/bloklar.test.tsx`
- Test: `lib/narx.test.ts`

**Interfeyslar:**
- Beradi: `STADION_NARXI`, `TARIFLAR`, `type TarifKaliti`,
  `oylikNarx(stadionSoni)`, `sonFormat(son, lang)`.
- Beradi: `Kontent['narx']`, `Kontent['ishonch']`,
  `Kontent['qadamlar']`.

**Manba:** spec §5 (narx) va taqdimotning 22-sahifasi (ishonch,
qadamlar).

**Nima uchun narx sof funksiya:** jadvaldagi "qancha tejaladi"
ustuni qo'lda yozilsa, tarif o'zgarganda eskirib qoladi va buni
hech kim sezmaydi. Hisoblansa — bir joyda o'zgartirsak yetadi.

**Spec'dan bitta chekinish.** Spec §5 dagi jadval tejashni tanlangan
misol uchun ko'rsatadi ("15 tada 250 000", "50 tada 500 000"). Bu
raqamlar bir-biriga mos emas: Pro uchun 50 ta deyilgan, lekin 50 dan
korporativ tarif boshlanadi. Shuning uchun landing tejashni **har bir
tarifning eng yuqori nuqtasida** hisoblaydi va nechta stadionda
ekanini yonida yozadi. Natija: raqamlar o'zaro mos, qo'lda
yozilmaydi va tarif o'zgarsa o'zi yangilanadi.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`lib/narx.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { oylikNarx, STADION_NARXI } from './narx';

describe('oylikNarx', () => {
  it('kam stadionda har biri uchun alohida', () => {
    expect(oylikNarx(1)).toEqual({ narx: 50_000, tarif: 'boshlangich' });
    expect(oylikNarx(9)).toEqual({ narx: 450_000, tarif: 'boshlangich' });
  });

  it('paket arzon bo`lganda paketga o`tadi', () => {
    // 15 × 50 000 = 750 000, paket esa 500 000.
    expect(oylikNarx(15)).toEqual({ narx: 500_000, tarif: 'standart' });
    expect(oylikNarx(25)).toEqual({ narx: 1_000_000, tarif: 'biznes' });
  });

  it('chegarada paket bilan alohida narx teng', () => {
    // Aynan shu tenglik sakrashni yo'q qiladi: 10-stadion qo'shilganda
    // to'lov o'zgarmaydi.
    expect(oylikNarx(10).narx).toBe(STADION_NARXI * 10);
    expect(oylikNarx(20).narx).toBe(STADION_NARXI * 20);
    expect(oylikNarx(40).narx).toBe(STADION_NARXI * 40);
  });

  it('50 va undan ko`pi kelishuv asosida', () => {
    expect(oylikNarx(50)).toEqual({ narx: null, tarif: 'korporativ' });
    expect(oylikNarx(120)).toEqual({ narx: null, tarif: 'korporativ' });
  });

  it('hech qachon har biri 50 000 dan qimmat bo`lmaydi', () => {
    // Paketning butun ma'nosi shu. Jadvalda xato bo'lsa shu yerda
    // ushlanadi.
    for (let n = 1; n <= 49; n++) {
      expect(oylikNarx(n).narx).toBeLessThanOrEqual(STADION_NARXI * n);
    }
  });

  it('stadion qo`shilganda to`lov kamaymaydi', () => {
    // Teskarisi bo'lsa, mijoz "yana bitta maydon qo'shsam arzonroq
    // bo'ladimi?" degan savolga tushardi.
    for (let n = 1; n <= 48; n++) {
      expect(oylikNarx(n + 1).narx!).toBeGreaterThanOrEqual(
        oylikNarx(n).narx!,
      );
    }
  });

  it('noto`g`ri son uchun boshlang`ich tarif', () => {
    expect(oylikNarx(0).narx).toBe(0);
  });
});
```

- [x] **Qadam 2: Test yiqilishini tekshirish**

Ishga tushiring: `npx vitest run lib/narx`

Kutilgan natija: FAIL — `./narx` topilmaydi.

- [x] **Qadam 3: Narx modulini yozish**

`lib/narx.ts`:

```ts
import type { Lang } from './til';

/** Bitta stadionning oylik narxi — sahifadagi eng katta raqam. */
export const STADION_NARXI = 50_000;

export type TarifKaliti =
  | 'boshlangich'
  | 'standart'
  | 'biznes'
  | 'pro'
  | 'korporativ';

export type Tarif = {
  kalit: TarifKaliti;
  /** Oylik summa. `null` — kelishuv asosida. */
  narx: number | null;
  /** Tarif qamraydigan eng ko'p stadion. `null` — chegarasiz. */
  maks: number | null;
  /** Tarif foydali bo'la boshlaydigan stadion soni — jadvalda ko'rsatiladi. */
  minFoydali: number;
};

/*
 * Chegaralar tasodifiy emas: 50 000 × 10 = 500 000,
 * 50 000 × 20 = 1 000 000, 50 000 × 40 = 2 000 000. Shu tenglik
 * tufayli 10, 20 va 40-stadion qo'shilganda to'lov sakramaydi.
 */
export const TARIFLAR: readonly Tarif[] = [
  { kalit: 'boshlangich', narx: null, maks: 9, minFoydali: 1 },
  { kalit: 'standart', narx: 500_000, maks: 19, minFoydali: 10 },
  { kalit: 'biznes', narx: 1_000_000, maks: 39, minFoydali: 20 },
  { kalit: 'pro', narx: 2_000_000, maks: 49, minFoydali: 40 },
  { kalit: 'korporativ', narx: null, maks: null, minFoydali: 50 },
];

export type NarxNatijasi = { narx: number | null; tarif: TarifKaliti };

/**
 * Mijoz qaysi biri arzon bo'lsa shuni to'laydi: har bir stadion uchun
 * alohida yoki mos keladigan paket.
 */
export function oylikNarx(stadionSoni: number): NarxNatijasi {
  const n = Math.max(0, Math.floor(stadionSoni));
  const alohida = STADION_NARXI * n;

  const paket = TARIFLAR.find(
    (t) => t.narx !== null && t.maks !== null && n <= t.maks,
  );

  if (paket === undefined) {
    // 50+ — jadvalda chegara yo'q, narx kelishuv asosida.
    return { narx: null, tarif: 'korporativ' };
  }

  return paket.narx! <= alohida
    ? { narx: paket.narx, tarif: paket.kalit }
    : { narx: alohida, tarif: 'boshlangich' };
}

/**
 * Ming ajratgichi tilga qarab: o'zbekchada bo'sh joy, ruschada ham.
 * `Intl` ni to'g'ridan-to'g'ri chaqirsak server va brauzer turli
 * natija berishi mumkin edi — locale qat'iy beriladi.
 */
export function sonFormat(son: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'uz-UZ').format(son);
}
```

- [x] **Qadam 4: Test o'tishini tekshirish**

Ishga tushiring: `npx vitest run lib/narx`

Kutilgan natija: 7 ta test PASS.

- [x] **Qadam 5: Blok testlarini yozish**

`komponentlar/bloklar/bloklar.test.tsx` oxiriga:

```tsx
describe('Narx bloki', () => {
  it.each(TILLAR)('%s: asosiy raqam eng ko`zga tashlanadi', (lang) => {
    const t = kontent(lang).narx;
    render(<Narx lang={lang} />);

    // Mijozlarning aksariyati 1–4 maydonli. Ular birinchi ko'radigan
    // raqam 50 000 bo'lishi kerak, 2 million emas.
    expect(
      screen.getByRole('heading', { level: 2, name: t.sarlavha }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('asosiy-narx')).toHaveTextContent('50');
  });

  it.each(TILLAR)('%s: beshta tarif qatori', (lang) => {
    render(<Narx lang={lang} />);
    // Sarlavha qatori + beshta tarif.
    expect(screen.getAllByRole('row')).toHaveLength(6);
  });

  it('tejash ustuni hisoblanadi, qo`lda yozilmaydi', () => {
    render(<Narx lang="uz" />);
    // Standart 19 stadiongacha: 19 × 50 000 = 950 000, paket 500 000,
    // ya'ni 450 000 tejaladi. Raqam jadvalda emas, `lib/narx.ts` da.
    expect(screen.getByTestId('tejash-standart')).toHaveTextContent('450');
    // Boshlang'ich va korporativda tejash yo'q.
    expect(screen.getByTestId('tejash-boshlangich')).toHaveTextContent('—');
    expect(screen.getByTestId('tejash-korporativ')).toHaveTextContent('—');
  });
});

describe('Ishonch bloki', () => {
  it.each(TILLAR)('%s: to`rtta qoida', (lang) => {
    const t = kontent(lang).ishonch;
    render(<Ishonch lang={lang} />);
    for (const k of t.kartochkalar) {
      expect(
        screen.getByRole('heading', { level: 3, name: k.sarlavha }),
      ).toBeInTheDocument();
    }
  });
});

describe('Qadamlar bloki', () => {
  it.each(TILLAR)('%s: uchta qadam tartib raqami bilan', (lang) => {
    const t = kontent(lang).qadamlar;
    render(<Qadamlar lang={lang} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(
      t.shartlar.length + t.qadamlar.length,
    );
  });
});
```

Import qatoriga qo'shing:

```tsx
import { Narx } from './Narx';
import { Ishonch } from './Ishonch';
import { Qadamlar } from './Qadamlar';
```

- [x] **Qadam 6: Kontent tipini kengaytirish**

`content/types.ts` ga:

```ts
export type IshonchKartochkasi = { sarlavha: string; matn: string };
```

va `Kontent` ichiga:

```ts
  narx: {
    sarlavha: string;
    asosiySon: string;
    asosiyIzoh: string;
    paketlarSarlavha: string;
    paketlarIzoh: string;
    ustunlar: {
      tarif: string;
      narx: string;
      qachon: string;
      tejash: string;
    };
    /** Tarif kaliti → ko'rinadigan nom. `lib/narx.ts` dagi kalitlar. */
    nomlar: Record<
      'boshlangich' | 'standart' | 'biznes' | 'pro' | 'korporativ',
      string
    >;
    harBiri: string;
    kelishuv: string;
    /** "Qachondan foydali" ustuni uchun: "10 stadiondan". */
    stadiondan: string;
    /** Tejash katakchasi uchun: "450 000 (19 tada)". */
    tejashOrni: string;
    eslatma: string;
  };
  ishonch: {
    sarlavha: string;
    kartochkalar: [
      IshonchKartochkasi,
      IshonchKartochkasi,
      IshonchKartochkasi,
      IshonchKartochkasi,
    ];
  };
  qadamlar: {
    sarlavha: string;
    shartlar: string[];
    keyingiSarlavha: string;
    qadamlar: string[];
  };
```

- [x] **Qadam 7: O'zbekcha matn**

```ts
  narx: {
    sarlavha: 'Narx',
    asosiySon: '50 000',
    asosiyIzoh: "so`m — bitta stadion uchun oyiga",
    paketlarSarlavha: 'Ko`p stadionli tashkilotlar uchun paketlar',
    paketlarIzoh:
      'Paket majburiy emas. Qaysi biri arzon bo`lsa, siz shuni ' +
      "to`laysiz — stadion qo`shilganda to`lov keskin oshmaydi.",
    ustunlar: {
      tarif: 'Tarif',
      narx: 'Oyiga',
      qachon: 'Qachondan foydali',
      tejash: 'Tejash',
    },
    nomlar: {
      boshlangich: 'Boshlang`ich',
      standart: 'Standart',
      biznes: 'Biznes',
      pro: 'Pro',
      korporativ: 'Korporativ',
    },
    harBiri: 'har biri 50 000',
    kelishuv: 'kelishuv asosida',
    stadiondan: 'stadiondan',
    tejashOrni: 'tada',
    eslatma:
      "Hisob-kitob oylik. To`lov usuli va shartnoma demo suhbatida " +
      'kelishiladi.',
  },
  ishonch: {
    sarlavha: 'Ishonch qoidalari',
    kartochkalar: [
      {
        sarlavha: 'Ma`lumot ajratilgan',
        matn:
          "Har bir so`rov tashkilot ichida. Boshqa MCHJ ning broni, " +
          "mijozi, kassasi yo`q.",
      },
      {
        sarlavha: 'Vaqt to`qnashmaydi',
        matn:
          'Bir xil soatga ikkita bron bazada rad etiladi — hatto ikki ' +
          'kishi bir vaqtda bossa ham.',
      },
      {
        sarlavha: 'Pul aniq',
        matn:
          "Summa satr. Eski bron narxi keyin o`zgarmaydi. Qaytarish " +
          'alohida yozuv.',
      },
      {
        sarlavha: 'Sessiya xavfsiz',
        matn:
          "Kirish telefonga bog`liq. Noto`g`ri paroldan keyin hisob " +
          'vaqtincha yopiladi. Chiqish barcha qurilmadan mumkin.',
      },
    ],
  },
  qadamlar: {
    sarlavha: 'Qanday ishga tushadi',
    shartlar: [
      "Brauzerda ochiladi — alohida dastur o`rnatilmaydi. Telefon " +
      'orqali ham ishlaydi.',
      "Vaqt — Toshkent. Pul — so`m.",
      'Platforma tashkilot ochadi, direktor telefon va vaqtinchalik parol oladi.',
      "Direktor stadion, narx, ish vaqti va xodimlarni kiritadi — shu " +
      'kundan bron ketadi.',
    ],
    keyingiSarlavha: 'Keyingi qadam',
    qadamlar: [
      "30 daqiqalik demo: direktor va administrator hisobi bilan " +
      "kalendar, to`lov, smena.",
      'Bitta stadionda 1–2 haftalik sinov: jonli bronlar, kassa yopilishi.',
      'Tarmoqqa kengaytirish: ikkinchi maydon, menejer, hisobot.',
    ],
  },
```

- [x] **Qadam 8: Ruscha matn**

```ts
  narx: {
    sarlavha: 'Цена',
    asosiySon: '50 000',
    asosiyIzoh: 'сум — за один стадион в месяц',
    paketlarSarlavha: 'Пакеты для организаций с несколькими стадионами',
    paketlarIzoh:
      'Пакет не обязателен. Вы платите то, что дешевле, — при ' +
      'добавлении стадиона счёт не подскакивает.',
    ustunlar: {
      tarif: 'Тариф',
      narx: 'В месяц',
      qachon: 'Выгоден от',
      tejash: 'Экономия',
    },
    nomlar: {
      boshlangich: 'Начальный',
      standart: 'Стандарт',
      biznes: 'Бизнес',
      pro: 'Про',
      korporativ: 'Корпоративный',
    },
    harBiri: 'по 50 000',
    kelishuv: 'по договорённости',
    stadiondan: 'стадионов',
    tejashOrni: 'шт.',
    eslatma:
      'Расчёт помесячный. Способ оплаты и договор обсуждаются на демо.',
  },
  ishonch: {
    sarlavha: 'Правила доверия',
    kartochkalar: [
      {
        sarlavha: 'Данные разделены',
        matn:
          'Каждый запрос ограничен вашей организацией. Броней, клиентов ' +
          'и кассы другой компании не существует.',
      },
      {
        sarlavha: 'Время не пересекается',
        matn:
          'Вторая бронь на тот же час отклоняется в базе — даже если ' +
          'два человека нажали одновременно.',
      },
      {
        sarlavha: 'Деньги точны',
        matn:
          'Сумма построчно. Цена старой брони потом не меняется. ' +
          'Возврат — отдельная запись.',
      },
      {
        sarlavha: 'Сессия защищена',
        matn:
          'Вход по телефону. После неверных паролей аккаунт временно ' +
          'блокируется. Выйти можно со всех устройств.',
      },
    ],
  },
  qadamlar: {
    sarlavha: 'Как запускается',
    shartlar: [
      'Открывается в браузере — отдельная программа не нужна. Работает и с телефона.',
      'Время — ташкентское. Деньги — сум.',
      'Платформа создаёт организацию, директор получает телефон и временный пароль.',
      'Директор вносит стадионы, цены, часы работы и сотрудников — с этого дня идут брони.',
    ],
    keyingiSarlavha: 'Следующий шаг',
    qadamlar: [
      'Демо на 30 минут: календарь, оплата и смена под директором и администратором.',
      'Тест 1–2 недели на одном стадионе: живые брони, закрытие кассы.',
      'Расширение на сеть: второе поле, менеджер, отчёты.',
    ],
  },
```

- [x] **Qadam 9: Komponentlarni yozish**

`komponentlar/bloklar/Narx.tsx`:

```tsx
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
                      : `${sonFormat(tarif.narx, lang)}`}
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
```

`komponentlar/bloklar/Ishonch.tsx`:

```tsx
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Bolim } from '../Bolim';
import { Kartochka } from '../Kartochka';

export function Ishonch({ lang }: { lang: Lang }) {
  const t = kontent(lang).ishonch;

  return (
    <Bolim id="ishonch" sarlavha={t.sarlavha}>
      <div className="grid gap-4 sm:grid-cols-2">
        {t.kartochkalar.map((k) => (
          <Kartochka key={k.sarlavha}>
            <h3 className="font-semibold">{k.sarlavha}</h3>
            <p className="mt-2 text-sm text-matn-songan">{k.matn}</p>
          </Kartochka>
        ))}
      </div>
    </Bolim>
  );
}
```

`komponentlar/bloklar/Qadamlar.tsx`:

```tsx
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Bolim } from '../Bolim';

export function Qadamlar({ lang }: { lang: Lang }) {
  const t = kontent(lang).qadamlar;

  return (
    <Bolim id="qadamlar" sarlavha={t.sarlavha}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {t.shartlar.map((shart) => (
          <li
            key={shart}
            className="flex gap-3 rounded-karta border border-chegara bg-fon-karta p-4 text-sm text-matn-songan"
          >
            <span aria-hidden className="text-brend-yorug">
              ✓
            </span>
            <span>{shart}</span>
          </li>
        ))}
      </ul>

      <h3 className="mt-10 font-semibold">{t.keyingiSarlavha}</h3>
      {/* Raqamlangan ro'yxat: tartib bu yerda ma'noga ega. */}
      <ol className="mt-4 space-y-3">
        {t.qadamlar.map((qadam, i) => (
          <li key={qadam} className="flex gap-4">
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brend text-sm font-semibold text-white"
            >
              {i + 1}
            </span>
            <span className="pt-1 text-matn-songan">{qadam}</span>
          </li>
        ))}
      </ol>
    </Bolim>
  );
}
```

- [x] **Qadam 10: Sahifaga ulash**

`<main>` tartibi: `Sarlavha`, `Muammo`, `Imkoniyatlar`, `Komissiya`,
`Rollar`, `Narx`, `Ishonch`, `Qadamlar`.

- [x] **Qadam 11: Test o'tishini tekshirish**

Ishga tushiring: `npx vitest run`

Kutilgan natija: 14 ta yangi test PASS (jami 33).

- [x] **Qadam 12: Tekshiruv**

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

390px kenglikda narx jadvali sahifani emas, o'zini suradi.

- [x] **Qadam 13: Kommit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: narx, ishonch va qadamlar bloklari

Tarif jadvali sof funksiyadan: "qancha tejaladi" ustuni qo'lda
yozilsa, narx o'zgarganda eskirib qolardi va buni hech kim sezmasdi.

Ikki xossa test bilan qo'riqlanadi — to'lov hech qachon har biri
50 000 dan qimmat bo'lmaydi va stadion qo'shilganda kamaymaydi.
Jadvaldagi har qanday xato shu ikkisidan biriga uriladi.

Sahifadagi eng katta raqam 50 000: mijozlarning aksariyati 1–4
maydonli va birinchi ko'radigan narsasi 2 million bo'lmasligi kerak.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 6: Demo formasi (9-blok)

Butun saytning maqsadi shu blok. Qolgan hamma narsa odamni shu
yergacha olib keladi.

**Fayllar:**
- O'zgartirish: `content/types.ts`, `content/uz.ts`, `content/ru.ts`
- Yaratish: `lib/api.ts`, `komponentlar/bloklar/DemoFormasi.tsx`
- Yaratish: `.env.example`, `.env.local`
- O'zgartirish: `app/[lang]/page.tsx`
- Test: `komponentlar/bloklar/DemoFormasi.test.tsx`

**Interfeyslar:**
- Ishlatadi: `Bolim`, `kontent`, `Lang`.
- Beradi: `demoYuborish(malumot): Promise<void>` (`lib/api.ts`);
  `Kontent['forma']`.

**Backend tayyor** (`street-sport-back-api`, `main` tarmog'ida):
`POST /api/v1/public/demo-requests`, `@Public()`, daqiqasiga 5 ta.
Javob doim `201 { ok: true }` — honeypot to'ldirilgan yoki 24 soat
ichida takror kelgan bo'lsa ham.

**Forma to'g'ridan-to'g'ri API ga yozadi**, Next server orqali emas.
Sabab: proksi bo'lsa backend hamma so'rovni bitta IP dan ko'rardi va
daqiqasiga 5 ta cheklovi butun sayt uchun umumiy bo'lib qolardi —
bitta odam qolganlarni bloklab qo'yardi.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`komponentlar/bloklar/DemoFormasi.test.tsx`:

```tsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { kontent } from '@/content';
import { DemoFormasi } from './DemoFormasi';

const t = kontent('uz').forma;

function fetchMock(javob: { ok: boolean; status?: number }) {
  return vi.fn().mockResolvedValue({
    ok: javob.ok,
    status: javob.status ?? (javob.ok ? 201 : 500),
    json: async () => ({ ok: javob.ok }),
  });
}

async function toldir(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(t.ism.yorliq), 'Alisher Karimov');
  await user.type(screen.getByLabelText(t.telefon.yorliq), '93 954 21 11');
}

describe('DemoFormasi', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.test');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('to`ldirilgan formani yuboradi va rahmat ko`rsatadi', async () => {
    const f = fetchMock({ ok: true });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await toldir(user);
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    await waitFor(() => {
      expect(screen.getByText(t.muvaffaqiyat)).toBeInTheDocument();
    });

    expect(f).toHaveBeenCalledTimes(1);
    const [url, sozlama] = f.mock.calls[0]!;
    expect(url).toBe('https://api.test/api/v1/public/demo-requests');
    const yuborilgan = JSON.parse(String((sozlama as RequestInit).body));
    expect(yuborilgan.fullName).toBe('Alisher Karimov');
    expect(yuborilgan.phone).toBe('93 954 21 11');
  });

  it('bo`sh maydonda so`rov yubormaydi', async () => {
    const f = fetchMock({ ok: true });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    expect(f).not.toHaveBeenCalled();
    expect(screen.getByText(t.ism.xato)).toBeInTheDocument();
  });

  it('qisqa telefon raqamini rad etadi', async () => {
    const f = fetchMock({ ok: true });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await user.type(screen.getByLabelText(t.ism.yorliq), 'Alisher Karimov');
    await user.type(screen.getByLabelText(t.telefon.yorliq), '123');
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    // Backend ham tekshiradi, lekin foydalanuvchi javobni darrov
    // ko'rishi kerak — tarmoqqa chiqmasdan.
    expect(f).not.toHaveBeenCalled();
    expect(screen.getByText(t.telefon.xato)).toBeInTheDocument();
  });

  it('honeypot maydoni odamdan yashirin, lekin formada bor', () => {
    render(<DemoFormasi lang="uz" />);
    const asal = document.querySelector<HTMLInputElement>('input[name="website"]');

    expect(asal).not.toBeNull();
    // `display:none` ATAYLAB ishlatilmaydi — bot buni ko'radi va
    // maydonni tashlab ketadi. Ekrandan tashqariga chiqariladi.
    expect(asal).toHaveAttribute('tabindex', '-1');
    expect(asal).toHaveAttribute('aria-hidden', 'true');
    expect(asal).toHaveAttribute('autocomplete', 'off');
  });

  it('yuborish paytida tugma ikkinchi marta bosilmaydi', async () => {
    let ruxsat: (() => void) | undefined;
    const f = vi.fn().mockReturnValue(
      new Promise((resolve) => {
        ruxsat = () =>
          resolve({ ok: true, status: 201, json: async () => ({ ok: true }) });
      }),
    );
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await toldir(user);
    const tugma = screen.getByRole('button', { name: t.yuborish });
    await user.click(tugma);

    // Sekin internetda odam tugmani qayta bosadi. Backend takrorni
    // 24 soat ichida to'sadi, lekin ikkinchi so'rov umuman
    // ketmasligi kerak.
    expect(screen.getByRole('button')).toBeDisabled();
    ruxsat!();
    await waitFor(() => {
      expect(screen.getByText(t.muvaffaqiyat)).toBeInTheDocument();
    });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('server xatosida xabar beradi va qayta urinish qoldiradi', async () => {
    const f = fetchMock({ ok: false, status: 500 });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await toldir(user);
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    await waitFor(() => {
      expect(screen.getByText(t.xato)).toBeInTheDocument();
    });
    // Ma'lumot yo'qolmasligi kerak — odam qaytadan yozmasin.
    expect(screen.getByLabelText(t.ism.yorliq)).toHaveValue('Alisher Karimov');
    expect(screen.getByRole('button', { name: t.yuborish })).toBeEnabled();
  });

  it('429 uchun alohida xabar', async () => {
    const f = fetchMock({ ok: false, status: 429 });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await toldir(user);
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    // "Xatolik yuz berdi" deb aytsak, odam qayta-qayta bosardi va
    // cheklov yanada uzayardi.
    await waitFor(() => {
      expect(screen.getByText(t.kopUrinish)).toBeInTheDocument();
    });
  });
});
```

- [x] **Qadam 2: Test yiqilishini tekshirish**

Ishga tushiring: `npx vitest run DemoFormasi`

Kutilgan natija: FAIL — komponent mavjud emas.

- [x] **Qadam 3: Muhit o'zgaruvchisi**

`.env.example`:

```
# Backend manzili. Brauzerdan chaqiriladi, shuning uchun NEXT_PUBLIC_.
# Localda: http://localhost:3001
NEXT_PUBLIC_API_URL=https://ss-api.noventer.uz
```

`.env.local` (git ga tushmaydi — `.gitignore` da `.env*.local` bor):

```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**Backendda ham o'zgarish kerak.** Landing boshqa manzildan
yozgani uchun `street-sport-back-api/.env` dagi `CORS_ORIGINS` ga
landing manzili qo'shiladi:

```
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

Bu `street-sport-back-api` omborida alohida kommit.

- [x] **Qadam 4: API modulini yozish**

`lib/api.ts`:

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
  constructor(readonly status: number) {
    super(`API ${status}`);
    this.name = 'ApiXatosi';
  }
}

export async function demoYuborish(malumot: DemoMalumot): Promise<void> {
  const asos = process.env.NEXT_PUBLIC_API_URL;
  if (asos === undefined || asos === '') {
    // Sozlama unutilsa forma jimgina ishlamay turardi. Baland
    // yiqilgani yaxshiroq.
    throw new Error('NEXT_PUBLIC_API_URL sozlanmagan');
  }

  const javob = await fetch(`${asos}/api/v1/public/demo-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(malumot),
  });

  if (!javob.ok) throw new ApiXatosi(javob.status);
}
```

- [x] **Qadam 5: Kontent tipini kengaytirish**

```ts
export type FormaMaydoni = {
  yorliq: string;
  ozgaYozuv: string;
  xato?: string;
};
```

`Kontent` ichiga:

```ts
  forma: {
    sarlavha: string;
    izoh: string;
    ism: Required<FormaMaydoni>;
    telefon: Required<FormaMaydoni>;
    stadionSoni: FormaMaydoni;
    shahar: FormaMaydoni;
    izohMaydoni: FormaMaydoni;
    yuborish: string;
    yuborilmoqda: string;
    muvaffaqiyat: string;
    muvaffaqiyatIzoh: string;
    xato: string;
    kopUrinish: string;
    maxfiylik: string;
  };
```

- [x] **Qadam 6: O'zbekcha matn**

```ts
  forma: {
    sarlavha: 'Demo so`rash',
    izoh:
      "Raqamingizni qoldiring — 30 daqiqalik demo uchun bog`lanamiz. " +
      'Ro`yxatdan o`tish yoki karta kiritish shart emas.',
    ism: {
      yorliq: 'Ismingiz',
      ozgaYozuv: 'Alisher Karimov',
      xato: 'Ismingizni yozing (kamida 3 harf).',
    },
    telefon: {
      yorliq: 'Telefon raqami',
      ozgaYozuv: '+998 90 123 45 67',
      xato: 'Telefon raqamini to`liq yozing. Namuna: +998 90 123 45 67',
    },
    stadionSoni: { yorliq: 'Nechta stadion (ixtiyoriy)', ozgaYozuv: '2' },
    shahar: { yorliq: 'Shahar (ixtiyoriy)', ozgaYozuv: 'Toshkent' },
    izohMaydoni: {
      yorliq: 'Izoh (ixtiyoriy)',
      ozgaYozuv: 'Ikki maydonim bor, ko`rmoqchiman.',
    },
    yuborish: 'Yuborish',
    yuborilmoqda: 'Yuborilmoqda…',
    muvaffaqiyat: 'Murojaatingiz qabul qilindi.',
    muvaffaqiyatIzoh: 'Ish kunlari ichida siz bilan bog`lanamiz.',
    xato: 'Yuborib bo`lmadi. Internetni tekshirib, qaytadan urinib ko`ring.',
    kopUrinish: 'Juda ko`p urinish bo`ldi. Bir daqiqadan keyin urinib ko`ring.',
    maxfiylik:
      "Raqamingiz faqat shu murojaat uchun ishlatiladi va uchinchi " +
      'shaxsga berilmaydi.',
  },
```

- [x] **Qadam 7: Ruscha matn**

```ts
  forma: {
    sarlavha: 'Запросить демо',
    izoh:
      'Оставьте номер — свяжемся и покажем систему за 30 минут. ' +
      'Регистрация и карта не нужны.',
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
    stadionSoni: { yorliq: 'Сколько стадионов (необязательно)', ozgaYozuv: '2' },
    shahar: { yorliq: 'Город (необязательно)', ozgaYozuv: 'Ташкент' },
    izohMaydoni: {
      yorliq: 'Комментарий (необязательно)',
      ozgaYozuv: 'У меня два поля, хочу посмотреть.',
    },
    yuborish: 'Отправить',
    yuborilmoqda: 'Отправляем…',
    muvaffaqiyat: 'Заявка принята.',
    muvaffaqiyatIzoh: 'Свяжемся с вами в течение рабочего дня.',
    xato: 'Не удалось отправить. Проверьте интернет и попробуйте ещё раз.',
    kopUrinish: 'Слишком много попыток. Попробуйте через минуту.',
    maxfiylik:
      'Номер используется только для этой заявки и не передаётся ' +
      'третьим лицам.',
  },
```

- [x] **Qadam 8: Formani yozish**

`komponentlar/bloklar/DemoFormasi.tsx`:

```tsx
'use client';

import { useState, type FormEvent } from 'react';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { ApiXatosi, demoYuborish } from '@/lib/api';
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

    try {
      await demoYuborish({
        fullName: ism,
        phone: telefon,
        // Bo'sh maydon YUBORILMAYDI: backendda
        // `forbidNonWhitelisted` yoqilgan va bo'sh satr `city` uchun
        // to'g'ri, lekin `venueCount` uchun NaN bo'lardi.
        ...(Number.isFinite(soni) && soni > 0 ? { venueCount: soni } : {}),
        ...(String(malumot.get('city') ?? '').trim() !== ''
          ? { city: String(malumot.get('city')).trim() }
          : {}),
        ...(String(malumot.get('comment') ?? '').trim() !== ''
          ? { comment: String(malumot.get('comment')).trim() }
          : {}),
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
        <div
          role="status"
          className="rounded-karta border border-chegara bg-fon-karta p-8 text-center"
        >
          <p className="text-lg font-semibold">{t.muvaffaqiyat}</p>
          <p className="mt-2 text-matn-songan">{t.muvaffaqiyatIzoh}</p>
        </div>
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
```

- [x] **Qadam 9: Sahifaga ulash**

`<main>` oxiriga `<DemoFormasi lang={lang} />` qo'shing —
`Qadamlar` dan keyin.

- [x] **Qadam 10: Test o'tishini tekshirish**

Ishga tushiring: `npx vitest run`

Kutilgan natija: 7 ta yangi test PASS (jami 40).

- [x] **Qadam 11: Jonli tekshiruv**

Backend ishlab turgan bo'lishi kerak:

```bash
cd ../street-sport-back-api && npm run start:dev
```

Landing tomonida `npm run dev`, keyin `/uz` da formani to'ldirib
yuboring va bazadan tekshiring:

```bash
docker exec stadion-postgres psql -U stadion -d stadion \
  -c "SELECT full_name, phone, status, created_at FROM demo_requests ORDER BY created_at DESC LIMIT 3;"
```

Yozuv ko'rinishi kerak. Keyin xuddi shu raqam bilan yana yuboring —
javob muvaffaqiyatli bo'ladi, lekin ikkinchi qator paydo
bo'lmasligi kerak (24 soatlik takror himoyasi).

- [x] **Qadam 12: Tekshiruv**

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

- [x] **Qadam 13: Kommit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: demo formasi

Forma brauzerdan to'g'ridan-to'g'ri API ga yozadi. Next server
orqali proksi qilinmadi: u holda backend hamma so'rovni bitta IP
dan ko'rardi va daqiqasiga 5 ta cheklovi butun sayt uchun umumiy
bo'lib qolardi.

Honeypot display:none EMAS, ekrandan tashqarida: ko'p bot yashirin
maydonni aniqlab uni tashlab ketadi.

429 uchun alohida xabar — "xatolik yuz berdi" desak, odam
qayta-qayta bosib cheklovni yanada uzaytirardi.

Xato bo'lganda kiritilgan ma'lumot saqlanadi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 7: Pastki qism va qidiruv tizimi (10-blok)

**Fayllar:**
- O'zgartirish: `content/types.ts`, `content/uz.ts`, `content/ru.ts`
- Yaratish: `komponentlar/bloklar/Pastki.tsx`, `lib/sayt.ts`
- Yaratish: `app/sitemap.ts`, `app/robots.ts`
- O'zgartirish: `app/[lang]/layout.tsx`, `app/[lang]/page.tsx`
- O'zgartirish: `.env.example`, `.env.local`
- Test: `komponentlar/bloklar/pastki.test.tsx`, `lib/sayt.test.ts`

**Interfeyslar:**
- Beradi: `SAYT_MANZILI`, `toliqManzil(yol)` (`lib/sayt.ts`);
  `Kontent['pastki']`.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`lib/sayt.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('toliqManzil', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('sozlangan manzilni ishlatadi', async () => {
    vi.stubEnv('NEXT_PUBLIC_SAYT_URL', 'https://streetsport.uz');
    const { toliqManzil } = await import('./sayt');
    expect(toliqManzil('/uz')).toBe('https://streetsport.uz/uz');
  });

  it('oxiridagi qiya chiziqni ikkilantirmaydi', async () => {
    // `.env` da manzil ba'zan `/` bilan tugaydi. Ikki chiziqli URL
    // qidiruv tizimida boshqa sahifa deb hisoblanadi.
    vi.stubEnv('NEXT_PUBLIC_SAYT_URL', 'https://streetsport.uz/');
    const { toliqManzil } = await import('./sayt');
    expect(toliqManzil('/ru')).toBe('https://streetsport.uz/ru');
  });

  it('sozlanmagan bo`lsa localhost', async () => {
    vi.stubEnv('NEXT_PUBLIC_SAYT_URL', '');
    const { toliqManzil } = await import('./sayt');
    expect(toliqManzil('/uz')).toBe('http://localhost:3000/uz');
  });
});
```

`komponentlar/bloklar/pastki.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TILLAR } from '@/lib/til';
import { kontent } from '@/content';
import { Pastki } from './Pastki';

describe('Pastki', () => {
  it.each(TILLAR)('%s: telefon va telegram bosiladigan', (lang) => {
    const t = kontent(lang).pastki;
    render(<Pastki lang={lang} />);

    // Telefon `tel:` bo'lmasa, telefondan ochgan odam raqamni qo'lda
    // ko'chirishi kerak bo'lardi — sotuvda bu yo'qotish.
    expect(screen.getByRole('link', { name: t.telefon })).toHaveAttribute(
      'href',
      'tel:+998939542111',
    );
    expect(screen.getByRole('link', { name: t.telegram })).toHaveAttribute(
      'href',
      'https://t.me/streetsportadmin',
    );
  });

  it.each(TILLAR)('%s: MCHJ nomi va manzil ko`rinadi', (lang) => {
    const t = kontent(lang).pastki;
    render(<Pastki lang={lang} />);
    expect(screen.getByText(t.tashkilot)).toBeInTheDocument();
    expect(screen.getByText(t.manzil)).toBeInTheDocument();
  });
});
```

- [x] **Qadam 2: Test yiqilishini tekshirish**

Ishga tushiring: `npx vitest run sayt pastki`

Kutilgan natija: FAIL — modullar topilmaydi.

- [x] **Qadam 3: Sayt manzili moduli**

`lib/sayt.ts`:

```ts
/**
 * Sayt manzili — sitemap, hreflang va OG teglari uchun. Nisbiy yo'l
 * bu joylarda ishlamaydi: qidiruv tizimi va Telegram to'liq manzil
 * kutadi.
 */
export function saytManzili(): string {
  const xom = process.env.NEXT_PUBLIC_SAYT_URL;
  const asos =
    xom === undefined || xom === '' ? 'http://localhost:3000' : xom;
  // `.env` da manzil ba'zan `/` bilan tugaydi; ikki chiziqli URL
  // qidiruv tizimi uchun boshqa sahifa.
  return asos.replace(/\/+$/, '');
}

export function toliqManzil(yol: string): string {
  return `${saytManzili()}${yol.startsWith('/') ? yol : `/${yol}`}`;
}
```

`.env.example` va `.env.local` ga qo'shing:

```
# Localda: http://localhost:3000
NEXT_PUBLIC_SAYT_URL=https://streetsport.uz
```

- [x] **Qadam 4: Kontent tipini kengaytirish**

```ts
  pastki: {
    tavsif: string;
    aloqaSarlavha: string;
    telefon: string;
    telegram: string;
    manzil: string;
    tashkilot: string;
    havolalarSarlavha: string;
    havolalar: { yorliq: string; langar: string }[];
    kirish: string;
    huquq: string;
  };
```

- [x] **Qadam 5: O'zbekcha matn**

```ts
  pastki: {
    tavsif:
      'Stadion boshqaruv tizimi: bron, kassa, smena, xodimlar va ' +
      'hisobot bitta panelda.',
    aloqaSarlavha: 'Aloqa',
    telefon: '+998 93 954 21 11',
    telegram: '@streetsportadmin',
    manzil: 'Toshkent shahri, Uchtepa tumani, Nayman MFY',
    tashkilot: 'StreetSport MCHJ',
    havolalarSarlavha: 'Bo`limlar',
    havolalar: [
      { yorliq: 'Mahsulot qamrovi', langar: '#imkoniyatlar' },
      { yorliq: 'Kim nima qila oladi', langar: '#rollar' },
      { yorliq: 'Narx', langar: '#narx' },
      { yorliq: 'Demo so`rash', langar: '#demo' },
    ],
    kirish: 'Tizimga kirish',
    huquq: 'Barcha huquqlar himoyalangan.',
  },
```

- [x] **Qadam 6: Ruscha matn**

```ts
  pastki: {
    tavsif:
      'Система управления стадионом: брони, касса, смены, сотрудники ' +
      'и отчёты в одной панели.',
    aloqaSarlavha: 'Контакты',
    telefon: '+998 93 954 21 11',
    telegram: '@streetsportadmin',
    manzil: 'г. Ташкент, Учтепинский район, МФЙ Найман',
    tashkilot: 'ООО StreetSport',
    havolalarSarlavha: 'Разделы',
    havolalar: [
      { yorliq: 'Что входит в продукт', langar: '#imkoniyatlar' },
      { yorliq: 'Кто что может', langar: '#rollar' },
      { yorliq: 'Цена', langar: '#narx' },
      { yorliq: 'Запросить демо', langar: '#demo' },
    ],
    kirish: 'Войти в систему',
    huquq: 'Все права защищены.',
  },
```

- [x] **Qadam 7: Pastki qismni yozish**

`komponentlar/bloklar/Pastki.tsx`:

```tsx
import Image from 'next/image';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';

const TELEFON_RAQAM = '+998939542111';
const TELEGRAM = 'https://t.me/streetsportadmin';
const ADMINKA = 'https://ss-admin.noventer.uz';

export function Pastki({ lang }: { lang: Lang }) {
  const t = kontent(lang).pastki;
  const yil = new Date().getFullYear();

  return (
    <footer className="border-t border-chegara px-4 py-12">
      <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3">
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
                <a href={h.langar} className="hover:text-matn">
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
      </div>

      <p className="mx-auto mt-10 max-w-6xl text-xs text-matn-songan">
        © {yil} {t.tashkilot}. {t.huquq}
      </p>
    </footer>
  );
}
```

- [x] **Qadam 8: Qidiruv tizimi uchun**

`app/sitemap.ts`:

```ts
import type { MetadataRoute } from 'next';
import { TILLAR } from '@/lib/til';
import { toliqManzil } from '@/lib/sayt';

export default function sitemap(): MetadataRoute.Sitemap {
  return TILLAR.map((lang) => ({
    url: toliqManzil(`/${lang}`),
    changeFrequency: 'monthly',
    priority: lang === 'uz' ? 1 : 0.8,
  }));
}
```

`app/robots.ts`:

```ts
import type { MetadataRoute } from 'next';
import { toliqManzil } from '@/lib/sayt';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: toliqManzil('/sitemap.xml'),
  };
}
```

`app/[lang]/layout.tsx` dagi `generateMetadata` ni to'liq almashtiring:

```tsx
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!tilMi(lang)) return {};
  const t = kontent(lang).meta;

  return {
    metadataBase: new URL(saytManzili()),
    title: t.title,
    description: t.description,
    alternates: {
      canonical: toliqManzil(`/${lang}`),
      // `hreflang` usiz Google ikki tilni ikki xil sayt deb ko'radi
      // va bittasini "nusxa" deb tushirib yuborishi mumkin.
      languages: {
        uz: toliqManzil('/uz'),
        ru: toliqManzil('/ru'),
        'x-default': toliqManzil('/uz'),
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'StreetSport',
      locale: lang === 'ru' ? 'ru_RU' : 'uz_UZ',
      title: t.title,
      description: t.description,
      url: toliqManzil(`/${lang}`),
      // Telegram va WhatsApp da havola shu surat bilan ko'rinadi —
      // sotuvda havola aynan shu ikkisi orqali tarqaladi.
      images: [{ url: '/ekranlar/04-kalendar.png', width: 2880, height: 1800 }],
    },
  };
}
```

va importlarni to'ldiring:

```tsx
import { saytManzili, toliqManzil } from '@/lib/sayt';
```

- [x] **Qadam 9: Sahifaga ulash**

`app/[lang]/page.tsx` da `</main>` dan keyin `<Pastki lang={lang} />`.

- [x] **Qadam 10: Test o'tishini tekshirish**

Ishga tushiring: `npx vitest run`

Kutilgan natija: 7 ta yangi test PASS (jami 47).

- [x] **Qadam 11: Tekshiruv**

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

`npm run dev` da tekshiring:
- `http://localhost:3000/sitemap.xml` — ikki manzil
- `http://localhost:3000/robots.txt` — sitemap havolasi
- Sahifa manbasida `hreflang="ru"` va `og:image`

- [x] **Qadam 12: Kommit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: pastki qism, sitemap va hreflang

Telefon `tel:` havolasi — telefondan ochgan odam bosib qo'ng'iroq
qilsin, raqamni qo'lda ko'chirmasin.

hreflang usiz Google ikki tilni ikki xil sayt deb ko'rib, bittasini
nusxa deb tushirib yuborishi mumkin edi.

og:image kalendar ekrani: havola Telegram va WhatsApp orqali
tarqaladi va u yerda surat birinchi ko'rinadi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 8: Konteyner va yuritish

**Fayllar:**
- Yaratish: `Dockerfile`, `.dockerignore`, `docker-compose.prod.yml`
- Yaratish: `README.md`
- O'zgartirish: `next.config.ts` (tekshirish — `output: 'standalone'`
  1-vazifada qo'yilgan)

**Naqsh:** `street-sport-back-api/Dockerfile` bilan bir xil —
uch bosqich, `node:20-alpine`, root bo'lmagan foydalanuvchi,
HEALTHCHECK. Ops tomonida ikkala xizmat bir xil ko'rinishi kerak.

- [x] **Qadam 1: `.dockerignore`**

```
node_modules
.next
.git
.env*.local
docs
README.md
```

- [x] **Qadam 2: `Dockerfile`**

```dockerfile
# 1-bosqich: bog'liqliklar
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# 2-bosqich: qurilish
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* qurilish PAYTIDA kodga yoziladi — ish vaqtida
# o'zgartirib bo'lmaydi. Shuning uchun ular build-arg sifatida keladi.
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SAYT_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SAYT_URL=$NEXT_PUBLIC_SAYT_URL
RUN npm run build

# 3-bosqich: ishga tushirish
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV TZ=Asia/Tashkent

# `standalone` faqat kerakli node_modules ni o'zi yig'adi —
# tasvir bir necha baravar kichik bo'ladi.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/uz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
```

- [x] **Qadam 3: `docker-compose.prod.yml`**

```yaml
services:
  landing:
    build:
      context: .
      args:
        NEXT_PUBLIC_API_URL: ${NEXT_PUBLIC_API_URL}
        NEXT_PUBLIC_SAYT_URL: ${NEXT_PUBLIC_SAYT_URL}
    restart: unless-stopped
    # Faqat localga bog'lanadi — tashqariga nginx chiqaradi.
    ports:
      - '127.0.0.1:3000:3000'
```

- [x] **Qadam 4: Konteynerni sinash**

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=https://ss-api.noventer.uz \
  --build-arg NEXT_PUBLIC_SAYT_URL=https://streetsport.uz \
  -t streetsport-landing:sinov .

docker run --rm -d -p 3100:3000 --name landing-sinov streetsport-landing:sinov
sleep 5
curl -sS -o /dev/null -w '%{http_code}\n' http://localhost:3100/uz   # 200
curl -sS -o /dev/null -w '%{http_code}\n' http://localhost:3100/ru   # 200
curl -sS -o /dev/null -w '%{http_code}\n' http://localhost:3100/     # 307
curl -sS http://localhost:3100/robots.txt | head -3
docker logs landing-sinov | tail -20
docker rm -f landing-sinov
```

Hammasi kutilganidek bo'lsa davom eting. Konteyner ichida
`NEXT_PUBLIC_API_URL` to'g'ri yozilganini tekshirish uchun `/uz`
sahifasi manbasida `ss-api.noventer.uz` qatorini qidiring:

```bash
docker run --rm -d -p 3100:3000 --name landing-sinov streetsport-landing:sinov
sleep 5
curl -sS http://localhost:3100/uz | grep -c 'ss-api.noventer.uz'   # 0 dan katta
docker rm -f landing-sinov
```

Agar `0` chiqsa, `ARG` build paytida uzatilmagan — qayta quring.

- [x] **Qadam 5: `README.md`**

```markdown
# StreetSport landing

Sotuv sayti: mahsulot nima ekani, kimga mo'ljallangani, narxi va
demo so'rovi formasi. O'zbek va rus tillarida.

## Ishga tushirish

```bash
npm ci
cp .env.example .env.local   # NEXT_PUBLIC_API_URL ni localhost:3001 qiling
npm run dev
```

`http://localhost:3000` — `/uz` ga yo'naltiradi.

Forma ishlashi uchun backend ham ishlab turishi kerak
(`street-sport-back-api`, `npm run start:dev`, 3001-port) va uning
`.env` idagi `CORS_ORIGINS` ga `http://localhost:3000` qo'shilgan
bo'lishi shart.

## Buyruqlar

| Buyruq | Ish |
|---|---|
| `npm run dev` | Ishlab chiqish serveri |
| `npm run build` | Ishlab chiqarish qurilishi |
| `npm test` | Testlar |
| `npm run typecheck` | Tiplar |
| `npm run lint` | oxlint |
| `npm run format` | prettier |

## Matnni o'zgartirish

Barcha matn `content/uz.ts` va `content/ru.ts` da. Shakl
`content/types.ts` da belgilangan: bir tilga maydon qo'shib
ikkinchisida unutilsa, `npm run typecheck` yiqiladi.

## Narx

`lib/narx.ts` — tarif jadvali va hisob qoidasi. Sahifadagi
raqamlar shu fayldan keladi, qo'lda yozilmaydi.

## Yuritish

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

`NEXT_PUBLIC_*` qurilish PAYTIDA kodga yoziladi — manzil
o'zgarsa konteynerni qayta qurish kerak.
```

- [x] **Qadam 6: Tekshiruv**

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

- [x] **Qadam 7: Kommit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat: konteyner va README

Dockerfile backend naqshi bilan: uch bosqich, node:20-alpine, root
bo'lmagan foydalanuvchi, HEALTHCHECK. Ops tomonida ikkala xizmat
bir xil ko'rinsin.

NEXT_PUBLIC_* build-arg sifatida: ular qurilish paytida kodga
yoziladi va ish vaqtida o'zgartirib bo'lmaydi. Buni bilmasdan
`environment:` ga yozib qo'yish oson va sayt jimgina noto'g'ri
manzilga so'rov yuborardi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Yakuniy tekshiruv

Hamma vazifa tugagach:

1. `npm run lint && npm run typecheck && npm test && npm run build`
2. `npm run dev` da 390px, 768px va 1280px kengliklarda:
   gorizontal aylanish yo'q, narx jadvali o'zi suriladi
3. `/uz` va `/ru` — hamma blok o'z tilida, aralashmagan
4. Til tugmasi ikki tomonga ishlaydi
5. Forma to'ldirilib yuboriladi, `demo_requests` da yozuv paydo
   bo'ladi; xuddi shu raqam bilan takror yuborilsa ikkinchi qator
   qo'shilmaydi
6. `/sitemap.xml`, `/robots.txt` ochiladi
7. `/en` — 404
8. Docker tasviri quriladi va `/uz` 200 qaytaradi

## Bu rejada QILINMAYDI

Spec §11 dagi ro'yxat kuchda: ochiq bron sayti, ochiq demo akkaunt,
to'lov tizimi, tarifni kodda majburlash, blog, uchinchi til.

Bundan tashqari:

- **Adminkadagi "Murojaatlar" sahifasi** (spec §9) — alohida reja,
  `street-sport-admin-ui` omborida. Usiz murojaatlar bazada
  ko'rilmay yotadi, shuning uchun u keyingi ish.
- **Domenga ko'chirish** (spec §12) — DNS, sertifikat, `CORS_ORIGINS`
  va `VITE_API_URL` o'zgarishi. Adminka va API birga ko'chishi shart.
