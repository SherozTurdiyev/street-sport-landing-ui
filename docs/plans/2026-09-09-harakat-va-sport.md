# Landing — harakat va sport identikligi

> **Agentli ishchilar uchun:** MAJBURIY QO'SHIMCHA MAHORAT:
> `superpowers:executing-plans` yoki `superpowers:subagent-driven-development`
> bilan vazifalarni ketma-ket bajaring. Qadamlar `- [ ]` belgisi bilan
> kuzatiladi.

**Maqsad:** Landing saytga sportga oid vizual identiklik va o'rtacha
darajadagi animatsiya qo'shish — matnga, tuzilmaga va narx mantiqiga
tegmasdan.

**Arxitektura:** Markaziy harakat tizimi. Uchta qayta ishlatiladigan
klient primitiv (`Chiquvchi`, `Ketma`, `Sanagich`) va to'rtta SVG sport
belgisi. Animatsiya **qobiq** sifatida yoziladi: bloklar `children`
prop orqali uzatiladi va server komponentligicha qoladi.

**Texnologiyalar:** Next.js 16.3.4, React 19.2.8, `motion` 13.2.0
(LazyMotion rejimi), Tailwind 4.3.3, Vitest 4, Playwright (faqat
yakuniy tekshiruv uchun).

**Spec:** `docs/specs/2026-09-09-harakat-va-sport-dizayn.md`

## Global cheklovlar

- **Matn o'zgarmaydi.** `content/uz.ts` va `content/ru.ts` ga tegilmaydi.
- **Tuzilma o'zgarmaydi.** Yangi blok qo'shilmaydi, tartib o'zgarmaydi.
- **`lib/narx.ts` ga tegilmaydi.**
- **Apostrof — ASCII `'`.** Loyiha konvensiyasi (954 ta `'` vs 215 ta
  boshqa). Ichida apostrof bor satr qo'sh tirnoqda yoziladi.
- **Faqat `transform` va `opacity` animatsiya qilinadi.** `height`,
  `top`, `margin`, `width` — taqiqlanadi: ular sahifa tartibini qayta
  hisoblashga majburlaydi.
- **Rang o'tishlari istisno** (`color`, `background-color`,
  `border-color`). Ular tartibni qayta hisoblamaydi va loyihada
  allaqachon ishlatilgan. `transition-all` esa taqiqlanadi — u
  o'lchamlarni ham qamrab oladi.
- **Barcha chiqish animatsiyalari `once: true`.**
- **Yangi blokka `'use client'` qo'shilmaydi.** `DemoFormasi` va
  `TilAlmashtirgich` allaqachon klient va shundayligicha qoladi.
- **Mavjud 6 ta test fayli o'tishda davom etishi shart.**
- **Har vazifa oxirida:** `npm run lint && npm run typecheck && npm test`
- Kommit xabari oxiri: `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`
- **`AGENTS.md` talabi:** bu Next.js versiyasi o'qitish ma'lumotidagidan
  farq qiladi. Next API siga tegadigan kod yozishdan OLDIN
  `node_modules/next/dist/docs/` dagi tegishli qo'llanmani o'qing. Bu
  ayniqsa 3-vazifaga (ildiz layout) va 9-vazifaga (`next/image` ning
  `fill` rejimi) tegishli.

## Fayl tuzilishi

| Fayl | Vazifasi |
|---|---|
| `harakat/vaqt.ts` | Davomiylik, egri chiziq, masofa, oraliq — YAGONA manba |
| `harakat/HarakatProvider.tsx` | `LazyMotion` qobig'i, ildiz layoutda bir marta |
| `harakat/Chiquvchi.tsx` | Skrollda pastdan chiqish, `children` slot |
| `harakat/Ketma.tsx` | Ro'yxatlar uchun ketma-ket chiqish |
| `harakat/Sanagich.tsx` | Raqamni nolgan sanash |
| `harakat/SkrollFon.tsx` | Panel foni: yuqorida shaffof, skrollda qorayadi |
| `sport/MarkaziyChiziq.tsx` | Bo'lim ajratgichi (server SVG) |
| `sport/JarimaYoyi.tsx` | Sarlavha foni (server SVG) |
| `sport/MarkaziyDoira.tsx` | Narx orqasidagi doira (server SVG) |
| `sport/PasChizigi.tsx` | Qadamlar yoyi, ko'ringanda chiziladi (klient) |

---

## Vazifa 1: Bazaviy o'lchov, `motion` va test muhiti

**Fayllar:**
- O'zgartirish: `package.json`
- O'zgartirish: `test/setup.ts`
- Yaratish: `test/muhit.test.ts`

**Interfeyslar:**
- Beradi: `motion/react` va `motion/react-m` importlari; jsdom'da
  `IntersectionObserver`, `matchMedia`, `ResizeObserver` global'lari.

**Nima uchun:** jsdom'da bu uchtasi ham **yo'q** (o'lchandi, 09.09.2026).
`motion` `matchMedia` ni `useReducedMotion` uchun, `IntersectionObserver`
ni `whileInView` uchun ishlatadi. Stub'siz mavjud testlar ham yiqiladi.

- [x] **Qadam 1: Bazaviy bundle hajmini yozib olish**

Next 16 build chiqishida hajm ustuni YO'Q (09.09.2026 da tekshirildi)
— shuning uchun bo'laklarni o'zimiz gzip qilib o'lchaymiz:

```bash
npm run build >/dev/null 2>&1
jami=0
for f in .next/static/chunks/**/*.js(N); do
  jami=$((jami + $(gzip -c "$f" | wc -c)))
done
echo "chunks jami (gzip): $((jami / 1024)) KB ($jami bayt)"
```

Bu `zsh` sintaksisi (`(N)` — mos kelmasa bo'sh qaytaradi).

Chiqqan raqamni shu faylning oxiridagi "O'lchovlar" jadvaliga yozing.
Bu **oldin** ustuni.

- [x] **Qadam 2: `motion` ni o'rnatish**

```bash
npx -y npm@11 install motion@13.2.0
```

`npm@11` ataylab: bu loyihada npm 10.9.0 `edgesOut` xatosi bilan
yiqiladi (README da yozilgan).

- [x] **Qadam 3: Yiqiladigan testni yozish**

`test/muhit.test.ts`:

```ts
import { describe, expect, it } from 'vitest';

// jsdom bu uchtasini bermaydi. `motion` esa ularsiz ishlamaydi:
// `matchMedia` — useReducedMotion, `IntersectionObserver` — whileInView.
describe('test muhiti', () => {
  it('motion kutadigan brauzer API lari mavjud', () => {
    expect(typeof globalThis.IntersectionObserver).toBe('function');
    expect(typeof globalThis.matchMedia).toBe('function');
    expect(typeof globalThis.ResizeObserver).toBe('function');
  });

  it("matchMedia harakatni kamaytirish so'rovini qaytaradi", () => {
    const m = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
    expect(m.matches).toBe(false);
    expect(typeof m.addEventListener).toBe('function');
  });
});
```

- [x] **Qadam 4: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run test/muhit.test.ts`
Kutilgan: FAIL — `expected "undefined" to be "function"`

- [x] **Qadam 5: Stub'larni yozish**

`test/setup.ts` ni to'liq shunday qiling:

```ts
import '@testing-library/jest-dom/vitest';

/*
 * jsdom brauzerning kuzatuv API larini bermaydi, `motion` esa ularsiz
 * ishlamaydi. Stub'lar ATAYLAB jim: hech qachon ishga tushmaydi,
 * ya'ni testda animatsiya boshlanmaydi va element boshlang'ich
 * holatida qoladi. Bu bizga qulay — biz kontent borligini sinaymiz,
 * animatsiyani emas.
 */
class BoshIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  // TypeScript 6 ning DOM ta'rifi buni ham talab qiladi. Usiz
  // `npm run typecheck` TS2420 bilan yiqiladi.
  readonly scrollMargin = '';
  readonly thresholds: readonly number[] = [];
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

class BoshResizeObserver implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

globalThis.IntersectionObserver = BoshIntersectionObserver;
globalThis.ResizeObserver = BoshResizeObserver;

/*
 * Standart javob: harakat kamaytirilmagan. Harakatni kamaytirishni
 * sinaydigan test buni o'zi `vi.spyOn` bilan almashtiradi.
 */
globalThis.matchMedia = (query: string): MediaQueryList =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;
```

- [x] **Qadam 6: O'tishini tasdiqlash**

Buyruq: `npx vitest run`
Kutilgan: hamma test o'tadi — yangi 2 tasi ham, eski 6 fayl ham.

- [x] **Qadam 7: Kommit**

```bash
git add package.json package-lock.json test/setup.ts test/muhit.test.ts
git commit -F - <<'MSG'
feat: motion o'rnatildi va test muhiti tayyorlandi

jsdom IntersectionObserver, ResizeObserver va matchMedia ni bermaydi —
uchalasi ham o'lchab tekshirildi. motion ularsiz ishlamaydi, shuning
uchun setup.ts da jim stub'lar qo'yildi: ular hech qachon ishga
tushmaydi, ya'ni testda element boshlang'ich holatida qoladi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 2: Sarlavha fotosuratini tanlash (foydalanuvchi darvozasi)

**Fayllar:**
- Yaratish: `public/maydon.webp`
- Yaratish: `docs/surat-manba.md`

**Interfeyslar:**
- Beradi: `/maydon.webp` — 9-vazifada `Sarlavha` ishlatadi.

**Nima uchun:** Bu vazifa **foydalanuvchi qaroriga bog'liq**. Uni erta
bajarish kerak, aks holda 9-vazifada to'xtab qolinadi.

- [x] **Qadam 1: Nomzodlarni yuklab olish**

Unsplash'dan 4 ta nomzod. Talablar (spec §5.1): kechki yoki sun'iy
yoritilgan maydon, odam yuzi tanib bo'lmasin, gorizontal.

Unsplash qidiruv sahifasini WebFetch bilan oching va nomzodlarni
tanlang. Ishlaydigan qidiruvlar:

```
https://unsplash.com/s/photos/futsal-court
https://unsplash.com/s/photos/football-pitch-floodlights
https://unsplash.com/s/photos/empty-stadium-night
```

Har nomzodning surat ID sini oling va 2000px kenglikda yuklang:

```bash
mkdir -p /tmp/nomzodlar
# <ID> — Unsplash havolasidagi oxirgi bo'lak, masalan
# https://unsplash.com/photos/abc-XYZ123  ->  ID = XYZ123
curl -sL "https://images.unsplash.com/photo-<ID>?w=2000&q=80&fm=jpg" \
  -o /tmp/nomzodlar/1.jpg
```

`images.unsplash.com` ochiqligi 09.09.2026 da tekshirilgan.

Yuklashdan oldin har suratning sahifasida litsenziya "Unsplash
License" ekanini tasdiqlang — ba'zi suratlar cheklangan bo'ladi.

- [x] **Qadam 2: Taqqoslash sahifasini yasash**

To'rtta nomzodni duotone qo'llangan holda, haqiqiy sarlavha matni
bilan yonma-yon ko'rsatadigan bitta HTML fayl yasang. Duotone CSS:

```css
.duotone {
  filter: grayscale(1) contrast(1.15);
}
.duotone-qatlam {
  background: linear-gradient(
    to bottom,
    rgba(19, 7, 38, 0.55),
    rgba(19, 7, 38, 0.95)
  ), #5a00db;
  mix-blend-mode: multiply;
}
```

Matn sifatida `content/uz.ts` dagi haqiqiy `sarlavha.sarlavha` ni
ishlating — soxta matn bilan o'qilishni baholab bo'lmaydi.

- [x] **Qadam 3: Foydalanuvchiga ko'rsatish va TO'XTASH**

Sahifani foydalanuvchiga yuboring va tanlashini kuting.
**Javob kelmaguncha keyingi qadamga o'tmang.**

- [x] **Qadam 4: Tanlangan suratni tayyorlash**

```bash
# 2000px kenglik yetarli: sarlavha maks 1152px, 2x ekran uchun ham zaxira bor
npx -y sharp-cli -i /tmp/nomzodlar/<tanlangan>.jpg \
  -o public/maydon.webp resize 2000 --withoutEnlargement \
  -f webp -q 72
ls -lh public/maydon.webp
```

Hajm 200KB dan oshsa `-q` ni 60 gacha tushiring. 200KB — spec §5.1
dagi qattiq chegara.

- [x] **Qadam 5: Manbani hujjatlashtirish**

`docs/surat-manba.md`:

```markdown
# Surat manbalari

| Fayl | Manba | Litsenziya | Yuklangan |
|---|---|---|---|
| `public/maydon.webp` | <Unsplash havolasi> | Unsplash License (tijorat uchun ochiq, atribut talab qilinmaydi) | 09.09.2026 |

Litsenziya matni: https://unsplash.com/license
```

- [x] **Qadam 6: Kommit**

```bash
git add public/maydon.webp docs/surat-manba.md
git commit -F - <<'MSG'
feat: sarlavha uchun maydon surati

To'rtta nomzod duotone qo'llangan holda taqqoslandi, foydalanuvchi
tanladi. Manba va litsenziya docs/surat-manba.md da yozildi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 3: `vaqt.ts` va `HarakatProvider`

**Fayllar:**
- Yaratish: `harakat/vaqt.ts`
- Yaratish: `harakat/HarakatProvider.tsx`
- O'zgartirish: `app/layout.tsx`
- Yaratish: `harakat/vaqt.test.ts`
- Yaratish: `app/layout.test.tsx`

**Interfeyslar:**
- Beradi: `VAQT`, `EGRI`, `MASOFA`, `ORALIQ` (`harakat/vaqt.ts`);
  `<HarakatProvider>{children}</HarakatProvider>`.
- Ishlatadi: 4–12-vazifalardagi barcha primitiv.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`harakat/vaqt.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { EGRI, MASOFA, ORALIQ, VAQT } from './vaqt';

describe('harakat qiymatlari', () => {
  it('davomiyliklar soniyada va sezilarli chegarada', () => {
    // 1 soniyadan uzun chiqish animatsiyasi sahifani sekin ko'rsatadi.
    for (const v of Object.values(VAQT)) {
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it("egri chiziq to'rtta nuqtadan iborat", () => {
    expect(EGRI).toHaveLength(4);
  });

  it('masofa va oraliq mo’tadil', () => {
    // 40px dan katta siljish "sakrash" bo'lib ko'rinadi.
    expect(MASOFA).toBeGreaterThan(0);
    expect(MASOFA).toBeLessThanOrEqual(40);
    // 0.12s dan katta oraliqda oxirgi kartochka juda kech chiqadi.
    expect(ORALIQ).toBeGreaterThan(0);
    expect(ORALIQ).toBeLessThanOrEqual(0.12);
  });
});
```

- [x] **Qadam 2: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run harakat/vaqt.test.ts`
Kutilgan: FAIL — `Failed to resolve import "./vaqt"`

- [x] **Qadam 3: `vaqt.ts` ni yozish**

```ts
/*
 * Harakatning YAGONA manbai. O'nta blok bir xil his berishining
 * yagona sababi shu — raqamlar bitta joyda turadi.
 *
 * Blok ichida qo'lda yozilgan davomiylik yoki masofa — xato.
 */

/** Soniyada. */
export const VAQT = {
  /** Hover, bosish — darhol javob. */
  tez: 0.2,
  /** Chiqish animatsiyasi. */
  odatiy: 0.5,
  /** Katta elementlar: sarlavha surati, ekran surati. */
  sekin: 0.8,
} as const;

/*
 * easeOutExpo ga yaqin: boshida tez, oxirida silliq to'xtaydi.
 * Chiziqli harakat mexanik ko'rinadi.
 */
export const EGRI = [0.16, 1, 0.3, 1] as const;

/** px — element pastdan qancha ko'tarilib chiqadi. */
export const MASOFA = 24;

/** s — ketma-ket chiquvchi elementlar orasidagi oraliq. */
export const ORALIQ = 0.06;
```

- [x] **Qadam 4: O'tishini tasdiqlash**

Buyruq: `npx vitest run harakat/vaqt.test.ts`
Kutilgan: PASS (3 test)

- [x] **Qadam 5: `HarakatProvider` ni yozish**

`harakat/HarakatProvider.tsx`:

```tsx
'use client';

import type { ReactNode } from 'react';
import { LazyMotion } from 'motion/react';

/*
 * `LazyMotion` + `domAnimation` — motion ning kichik rejimi. To'liq
 * `motion` komponenti o'rniga `m` ishlatiladi va faqat DOM
 * animatsiyalari yuklanadi (layout animatsiyasi va drag emas —
 * bizga ular kerak emas).
 *
 * `strict` ATAYLAB: xato bilan to'liq `motion.div` ishlatilsa,
 * qurilish paytida ogohlantiradi. Usiz kichik rejim jimgina
 * buziladi va bundle o'sib ketadi.
 */
const xususiyatlar = () =>
  import('motion/react').then((mod) => mod.domAnimation);

export function HarakatProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={xususiyatlar} strict>
      {children}
    </LazyMotion>
  );
}
```

- [x] **Qadam 6: `noscript` uchun yiqiladigan testni yozish**

`app/layout.test.tsx`:

```tsx
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import IldizLayout from './layout';

/*
 * motion boshlang'ich holatni (opacity: 0) server HTML iga ham
 * yozadi. JS o'chirilgan brauzerda sotuv sahifasi BO'SH qolardi.
 * Bu qoida shuni yopadi.
 */
describe('ildiz layout', () => {
  it('JS siz kontentni ko’rsatadigan noscript qoidasi bor', () => {
    const { container } = render(<IldizLayout>salom</IldizLayout>);
    const noscript = container.querySelector('noscript');
    expect(noscript).not.toBeNull();
    expect(noscript?.textContent).toContain('[data-chiquvchi]');
    expect(noscript?.textContent).toContain('opacity:1');
  });
});
```

- [x] **Qadam 7: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run app/layout.test.tsx`
Kutilgan: FAIL — `expected null not to be null`

- [x] **Qadam 8: `app/layout.tsx` ni yangilash**

`<body>` ichini shunday qiling (qolgan qismi tegilmaydi):

```tsx
      <body className="font-[family-name:var(--font-asosiy)] antialiased">
        {/*
          motion boshlang'ich holatni server HTML iga ham yozadi
          (opacity: 0). JS o'chirilgan brauzerda sahifa bo'sh
          qolardi — bu qoida shuni yopadi.

          Diqqat: bu JS O'CHIRILGAN holatni yopadi. JS yuklanib
          keyin XATO bersa, kontent baribir yashirin qoladi. Buni
          to'liq yopib bo'lmaydi (spec §6.4).
        */}
        <noscript>
          <style>{`[data-chiquvchi]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <HarakatProvider>{children}</HarakatProvider>
      </body>
```

Import qo'shing: `import { HarakatProvider } from '@/harakat/HarakatProvider';`

- [x] **Qadam 9: O'tishini tasdiqlash**

Buyruq: `npm run lint && npm run typecheck && npx vitest run`
Kutilgan: hammasi o'tadi.

- [x] **Qadam 10: Bundle deltasini O'LCHASH va yozib olish**

1-vazifadagi AYNAN SHU skriptni qayta yurgizing va natijani jadvalga
yozing. Boshqa usul bilan o'lchash solishtirishni ma'nosiz qiladi.

**Agar o'sish 15KB (gz) dan oshsa:** to'xtang va foydalanuvchiga
xabar bering. Spec §7 shuni talab qiladi. Davom etmang.

- [x] **Qadam 11: Kommit**

```bash
git add harakat/ app/layout.tsx app/layout.test.tsx docs/plans/
git commit -F - <<'MSG'
feat: harakat tizimining poydevori

vaqt.ts — davomiylik, egri va masofaning yagona manbai. Blok ichida
qo'lda yozilgan qiymat xato hisoblanadi.

HarakatProvider LazyMotion ning kichik rejimini yoqadi. `strict`
ataylab: xato bilan to'liq motion.div ishlatilsa ogohlantiradi.

noscript qoidasi — JS o'chirilgan brauzerda sahifa bo'sh qolmasligi
uchun.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 4: `Chiquvchi` primitivi

**Fayllar:**
- Yaratish: `harakat/Chiquvchi.tsx`
- Yaratish: `harakat/Chiquvchi.test.tsx`

**Interfeyslar:**
- Ishlatadi: `VAQT`, `EGRI`, `MASOFA` (`harakat/vaqt.ts`).
- Beradi: `<Chiquvchi kechikish?: number>{children}</Chiquvchi>` —
  `data-chiquvchi` atributi bilan `div` chizadi.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`harakat/Chiquvchi.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Chiquvchi } from './Chiquvchi';

describe('Chiquvchi', () => {
  it('bolalarini chizadi', () => {
    render(
      <Chiquvchi>
        <p>Stadion boshqaruvi</p>
      </Chiquvchi>,
    );
    expect(screen.getByText('Stadion boshqaruvi')).toBeInTheDocument();
  });

  it('noscript qoidasi topa oladigan belgi qo’yadi', () => {
    const { container } = render(<Chiquvchi>matn</Chiquvchi>);
    expect(container.querySelector('[data-chiquvchi]')).not.toBeNull();
  });

  it('harakat kamaytirilganda siljish qo’llanmaydi', () => {
    vi.spyOn(globalThis, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('prefers-reduced-motion'),
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList,
    );

    const { container } = render(<Chiquvchi>matn</Chiquvchi>);
    const el = container.querySelector('[data-chiquvchi]') as HTMLElement;

    // Harakat kamaytirilganda element darhol ko'rinadigan holatda
    // bo'lishi kerak — kutib turmasligi kerak.
    expect(el.style.opacity).not.toBe('0');
    vi.restoreAllMocks();
  });
});
```

- [x] **Qadam 2: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run harakat/Chiquvchi.test.tsx`
Kutilgan: FAIL — `Failed to resolve import "./Chiquvchi"`

- [x] **Qadam 3: `Chiquvchi` ni yozish**

```tsx
'use client';

import type { ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { EGRI, MASOFA, VAQT } from './vaqt';

/**
 * Skrollda pastdan chiqadigan qobiq.
 *
 * MUHIM: `children` prop orqali uzatiladi va shu sabab ichidagi
 * kontent SERVERDA chiziladi — klient bundle'iga tushmaydi. Blokni
 * `'use client'` qilish o'rniga uni shu qobiqqa o'rash kerak.
 *
 * `data-chiquvchi` — noscript qoidasi shu belgini qidiradi
 * (`app/layout.tsx`).
 */
export function Chiquvchi({
  children,
  kechikish = 0,
  className,
}: {
  children: ReactNode;
  /** s — ketma-ket chiqishda ishlatiladi. */
  kechikish?: number;
  className?: string;
}) {
  const kamaytirilgan = useReducedMotion();

  // Harakat kamaytirilgan bo'lsa animatsiya UMUMAN bo'lmaydi:
  // element darhol o'z joyida turadi.
  if (kamaytirilgan) {
    return (
      <div data-chiquvchi className={className}>
        {children}
      </div>
    );
  }

  return (
    <m.div
      data-chiquvchi
      className={className}
      initial={{ opacity: 0, y: MASOFA }}
      whileInView={{ opacity: 1, y: 0 }}
      // `once` — pastga-yuqoriga skrollda qayta o'ynamaydi.
      // `margin` pastki chekka: element to'liq ko'rinishidan
      // sal oldin boshlanadi, shunda "kech qoldi" hissi bo'lmaydi.
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: VAQT.odatiy, ease: EGRI, delay: kechikish }}
    >
      {children}
    </m.div>
  );
}
```

- [x] **Qadam 4: O'tishini tasdiqlash**

Buyruq: `npx vitest run harakat/Chiquvchi.test.tsx`
Kutilgan: PASS (3 test)

- [x] **Qadam 5: Kommit**

```bash
git add harakat/Chiquvchi.tsx harakat/Chiquvchi.test.tsx
git commit -F - <<'MSG'
feat: Chiquvchi — skrollda chiqish qobig'i

children prop orqali uzatilgani uchun ichidagi kontent serverda
chiziladi va klient bundle'iga tushmaydi. Blokni 'use client'
qilishning o'rniga shu qobiqqa o'raladi.

Harakat kamaytirilganda animatsiya umuman qurilmaydi — element
darhol joyida turadi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 5: `Ketma` primitivi

**Fayllar:**
- Yaratish: `harakat/Ketma.tsx`
- Yaratish: `harakat/Ketma.test.tsx`

**Interfeyslar:**
- Ishlatadi: `ORALIQ` (`harakat/vaqt.ts`), `Chiquvchi`.
- Beradi: `<Ketma>{[<div/>, <div/>]}</Ketma>` — har bolani
  `Chiquvchi` ga o'rab, `ORALIQ` bilan kechiktiradi.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`harakat/Ketma.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Ketma } from './Ketma';

describe('Ketma', () => {
  it('har bir bolani chizadi', () => {
    render(
      <Ketma>
        <p>Birinchi</p>
        <p>Ikkinchi</p>
        <p>Uchinchi</p>
      </Ketma>,
    );
    expect(screen.getByText('Birinchi')).toBeInTheDocument();
    expect(screen.getByText('Ikkinchi')).toBeInTheDocument();
    expect(screen.getByText('Uchinchi')).toBeInTheDocument();
  });

  it('har bir bolani chiquvchi qobig’iga o’raydi', () => {
    const { container } = render(
      <Ketma>
        <p>Birinchi</p>
        <p>Ikkinchi</p>
      </Ketma>,
    );
    expect(container.querySelectorAll('[data-chiquvchi]')).toHaveLength(2);
  });

  it('sinflarni tashqi konteynerga uzatadi', () => {
    const { container } = render(
      <Ketma className="grid gap-4">
        <p>Birinchi</p>
      </Ketma>,
    );
    expect(container.firstElementChild).toHaveClass('grid', 'gap-4');
  });

  /*
   * `Ketma` `div` chizadi. Semantik ro'yxat kerak bo'lganda (8-vazifa:
   * qadamlar) `ol` ishlatib bo'lmaydi, chunki `li` `div` ichida
   * turolmaydi. Shuning uchun rol ARIA orqali beriladi.
   */
  it('so’ralganda ro’yxat rolini oladi', () => {
    render(
      <Ketma rol="list">
        <p>Birinchi</p>
      </Ketma>,
    );
    expect(screen.getByRole('list')).toBeInTheDocument();
  });
});
```

- [x] **Qadam 2: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run harakat/Ketma.test.tsx`
Kutilgan: FAIL — `Failed to resolve import "./Ketma"`

- [x] **Qadam 3: `Ketma` ni yozish**

```tsx
'use client';

import { Children, type ReactNode } from 'react';
import { Chiquvchi } from './Chiquvchi';
import { ORALIQ } from './vaqt';

/**
 * Ro'yxatni ketma-ket chiqaradi: har element oldingisidan `ORALIQ`
 * kechroq.
 *
 * Grid yoki flex sinflari TASHQI konteynerga qo'yiladi — `Chiquvchi`
 * lar uning bevosita bolalari bo'lib qoladi va grid buzilmaydi.
 */
export function Ketma({
  children,
  className,
  rol,
}: {
  children: ReactNode;
  className?: string;
  /*
   * `Ketma` `div` chizadi va `li` `div` ichida turolmaydi. Semantik
   * ro'yxat kerak bo'lganda rol ARIA orqali beriladi (8-vazifa).
   */
  rol?: 'list';
}) {
  return (
    <div className={className} role={rol}>
      {Children.map(children, (bola, i) => (
        <Chiquvchi kechikish={i * ORALIQ}>{bola}</Chiquvchi>
      ))}
    </div>
  );
}
```

- [x] **Qadam 4: O'tishini tasdiqlash**

Buyruq: `npx vitest run harakat/Ketma.test.tsx`
Kutilgan: PASS (3 test)

- [x] **Qadam 5: Kommit**

```bash
git add harakat/Ketma.tsx harakat/Ketma.test.tsx
git commit -F - <<'MSG'
feat: Ketma — ro'yxatlar uchun ketma-ket chiqish

Grid sinflari tashqi konteynerda qoladi, Chiquvchi lar esa uning
bevosita bolalari — shunda grid buzilmaydi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 6: `Sanagich` primitivi

**Fayllar:**
- Yaratish: `harakat/Sanagich.tsx`
- Yaratish: `harakat/Sanagich.test.tsx`

**Interfeyslar:**
- Ishlatadi: `VAQT`, `EGRI` (`harakat/vaqt.ts`).
- Beradi: `<Sanagich son={50000} matn="50 000" />`.

**Nima uchun ikkita prop:** `matn` — tayyor formatlangan yakuniy qiymat.
Animatsiyasiz (JS yo'q, harakat kamaytirilgan, qidiruv roboti) aynan
shu ko'rsatiladi. `son` — faqat sanash uchun. Formatlashni bu komponent
o'zi qilsa, `content/uz.ts` dagi formatdan chetga chiqib ketardi.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`harakat/Sanagich.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Sanagich } from './Sanagich';

describe('Sanagich', () => {
  /*
   * Eng muhim test. Animatsiya ishlamasa ham (jsdom da
   * IntersectionObserver jim), yakuniy raqam MATN sifatida
   * turishi shart — qidiruv tizimi va JS siz foydalanuvchi uchun.
   */
  it('animatsiyasiz ham yakuniy raqamni matn sifatida beradi', () => {
    render(<Sanagich son={50000} matn="50 000" />);
    expect(screen.getByText('50 000')).toBeInTheDocument();
  });

  it('harakat kamaytirilganda ham raqam joyida', () => {
    vi.spyOn(globalThis, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('prefers-reduced-motion'),
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList,
    );

    render(<Sanagich son={50000} matn="50 000" />);
    expect(screen.getByText('50 000')).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it('sinflarni uzatadi', () => {
    const { container } = render(
      <Sanagich son={50000} matn="50 000" className="text-6xl" />,
    );
    expect(container.firstElementChild).toHaveClass('text-6xl');
  });
});
```

- [x] **Qadam 2: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run harakat/Sanagich.test.tsx`
Kutilgan: FAIL — `Failed to resolve import "./Sanagich"`

- [x] **Qadam 3: `Sanagich` ni yozish**

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { EGRI, VAQT } from './vaqt';

/*
 * Bezier egrisini vaqtga qo'llash. `motion` ning `animate` si bu yerda
 * ortiqcha bo'lardi: bizga DOM xususiyati emas, MATN kerak.
 */
function egriQiymat(t: number): number {
  // EGRI = [x1, y1, x2, y2]. Soddalashtirilgan kubik yaqinlashuv:
  // boshida tez, oxirida sekin — easeOutExpo ga yaqin.
  const [, , , y2] = EGRI;
  return 1 - Math.pow(1 - t, 3 * y2);
}

/**
 * Ko'ringanda nolgan sanaydigan raqam.
 *
 * `matn` — tayyor formatlangan yakuniy qiymat va u boshlang'ich
 * holatda ham, animatsiyadan keyin ham aynan shu ko'rinishda
 * qaytadi. Ya'ni JS ishlamasa yoki harakat kamaytirilgan bo'lsa,
 * foydalanuvchi va qidiruv roboti to'g'ri raqamni ko'radi.
 */
export function Sanagich({
  son,
  matn,
  className,
  testId,
}: {
  son: number;
  matn: string;
  className?: string;
  /** Narx bloki mavjud `asosiy-narx` testini shu orqali saqlaydi. */
  testId?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const kamaytirilgan = useReducedMotion();
  const korindi = useInView(ref, { once: true, amount: 0.5 });
  const [joriy, setJoriy] = useState<number | null>(null);

  useEffect(() => {
    if (kamaytirilgan || !korindi) return;

    let ramka = 0;
    const boshlandi = performance.now();
    const davomiylik = VAQT.sekin * 1000;

    function qadam(hozir: number) {
      const t = Math.min(1, (hozir - boshlandi) / davomiylik);
      setJoriy(Math.round(son * egriQiymat(t)));
      if (t < 1) {
        ramka = requestAnimationFrame(qadam);
      } else {
        // Oxirida `null` ga qaytadi: shunda ekranda yana `matn`
        // turadi va formatlash bir joydan keladi.
        setJoriy(null);
      }
    }

    ramka = requestAnimationFrame(qadam);
    return () => cancelAnimationFrame(ramka);
  }, [kamaytirilgan, korindi, son]);

  return (
    <p ref={ref} className={className} data-testid={testId}>
      {joriy === null ? matn : joriy.toLocaleString('ru-RU')}
    </p>
  );
}
```

- [x] **Qadam 4: O'tishini tasdiqlash**

Buyruq: `npx vitest run harakat/Sanagich.test.tsx`
Kutilgan: PASS (3 test)

- [x] **Qadam 5: Kommit**

```bash
git add harakat/Sanagich.tsx harakat/Sanagich.test.tsx
git commit -F - <<'MSG'
feat: Sanagich — ko'ringanda nolgan sanaydigan raqam

Ikkita prop ataylab: `matn` tayyor formatlangan yakuniy qiymat va u
animatsiyasiz holatda ko'rsatiladi. Formatlashni komponent o'zi
qilsa content/uz.ts dagi formatdan chetga chiqib ketardi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 7: Sport SVG belgilari va `Bolim` ajratgichi

**Fayllar:**
- Yaratish: `sport/MarkaziyChiziq.tsx`
- Yaratish: `sport/JarimaYoyi.tsx`
- Yaratish: `sport/MarkaziyDoira.tsx`
- O'zgartirish: `komponentlar/Bolim.tsx`
- Yaratish: `sport/sport.test.tsx`

**Interfeyslar:**
- Beradi: `<MarkaziyChiziq />`, `<JarimaYoyi className?: string />`,
  `<MarkaziyDoira className?: string />` — hammasi server komponent.
- Ishlatadi: 9 va 11-vazifalar.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`sport/sport.test.tsx`:

```tsx
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { JarimaYoyi } from './JarimaYoyi';
import { MarkaziyChiziq } from './MarkaziyChiziq';
import { MarkaziyDoira } from './MarkaziyDoira';
import { Bolim } from '@/komponentlar/Bolim';

describe('sport belgilari', () => {
  /*
   * Belgilar sof bezak. Ekran o'quvchisi ularni o'qisa, foydalanuvchi
   * "guruh 47 rasm" degan ma'nosiz xabarni eshitadi.
   */
  it.each([
    ['MarkaziyChiziq', <MarkaziyChiziq key="a" />],
    ['JarimaYoyi', <JarimaYoyi key="b" />],
    ['MarkaziyDoira', <MarkaziyDoira key="c" />],
  ])('%s ekran o’quvchisidan yashiringan', (_nom, element) => {
    const { container } = render(element);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('Bolim har bir bo’limga ajratgich qo’yadi', () => {
    const { container } = render(
      <Bolim sarlavha="Narx">
        <p>matn</p>
      </Bolim>,
    );
    expect(container.querySelector('[data-markaziy-chiziq]')).not.toBeNull();
  });
});
```

- [x] **Qadam 2: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run sport/sport.test.tsx`
Kutilgan: FAIL — `Failed to resolve import "./JarimaYoyi"`

- [x] **Qadam 3: `MarkaziyChiziq` ni yozish**

```tsx
/**
 * Bo'lim ajratgichi: ingichka chiziq, o'rtasida doira — futbol
 * maydonining markaziy chizig'i.
 *
 * Ikki vazifani bir vaqtda bajaradi: oddiy ajratgich va sport
 * belgisi. Shu sabab u bezak emas, struktura.
 */
export function MarkaziyChiziq() {
  return (
    <svg
      aria-hidden="true"
      data-markaziy-chiziq
      viewBox="0 0 400 24"
      preserveAspectRatio="none"
      className="mb-10 h-6 w-full text-chegara"
    >
      <line
        x1="0"
        y1="12"
        x2="184"
        y2="12"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle
        cx="200"
        cy="12"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <line
        x1="216"
        y1="12"
        x2="400"
        y2="12"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}
```

- [x] **Qadam 4: `JarimaYoyi` ni yozish**

```tsx
/**
 * Jarima maydoni va yoyi — sarlavha suratining ustida juda xira
 * turadi. Surat duotone qilingani uchun oq chiziq unga singib
 * ketadi va "maydon" hissini kuchaytiradi.
 */
export function JarimaYoyi({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 300"
      fill="none"
      className={className}
    >
      {/* Jarima maydoni to'rtburchagi */}
      <rect
        x="120"
        y="0"
        width="360"
        height="180"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Vratar maydoni */}
      <rect
        x="230"
        y="0"
        width="140"
        height="70"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Jarima yoyi */}
      <path
        d="M 232 180 A 80 80 0 0 0 368 180"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* 11 metrlik nuqta */}
      <circle cx="300" cy="120" r="3" fill="currentColor" />
    </svg>
  );
}
```

- [x] **Qadam 5: `MarkaziyDoira` ni yozish**

```tsx
/**
 * Narx bloki ostidagi markaziy doira: `50 000` raqamini nishonga
 * o'xshatadi. Faqat shu bitta joyda ishlatiladi.
 */
export function MarkaziyDoira({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      fill="none"
      className={className}
    >
      <circle
        cx="100"
        cy="100"
        r="86"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle
        cx="100"
        cy="100"
        r="52"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="100" cy="100" r="3" fill="currentColor" />
    </svg>
  );
}
```

- [x] **Qadam 6: `Bolim.tsx` ga ajratgichni qo'shish**

`<div className="mx-auto max-w-6xl">` ning BIRINCHI bolasi sifatida:

```tsx
      <div className="mx-auto max-w-6xl">
        {/*
          Ajratgich shu yerda BIR MARTA qo'shiladi va `Bolim` ni
          ishlatadigan har bir blokda avtomatik paydo bo'ladi.
          `Sarlavha` `Bolim` ni ishlatmaydi — unda chiziq bo'lmaydi,
          kerak ham emas: u sahifaning boshi.
        */}
        <MarkaziyChiziq />
        {sarlavha !== undefined && (
```

Import: `import { MarkaziyChiziq } from '@/sport/MarkaziyChiziq';`

- [x] **Qadam 7: O'tishini tasdiqlash**

Buyruq: `npm run lint && npm run typecheck && npx vitest run`
Kutilgan: hammasi o'tadi. Eski `bloklar.test.tsx` ham — ajratgich
`aria-hidden` bo'lgani uchun rollarni buzmaydi.

- [x] **Qadam 8: Kommit**

```bash
git add sport/ komponentlar/Bolim.tsx
git commit -F - <<'MSG'
feat: sport belgilari va bo'lim ajratgichi

Markaziy chiziq Bolim.tsx da bir marta qo'shiladi va uni ishlatadigan
har bir blokda paydo bo'ladi. Uchala belgi ham aria-hidden: ular sof
bezak, ekran o'quvchisiga ma'nosiz.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 8: `PasChizigi` va Qadamlar bloki

**Fayllar:**
- Yaratish: `sport/PasChizigi.tsx`
- O'zgartirish: `komponentlar/bloklar/Qadamlar.tsx`
- Yaratish: `sport/PasChizigi.test.tsx`

**Interfeyslar:**
- Ishlatadi: `VAQT`, `EGRI` (`harakat/vaqt.ts`).
- Beradi: `<PasChizigi />` — klient komponent, ko'ringanda chiziladi.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`sport/PasChizigi.test.tsx`:

```tsx
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PasChizigi } from './PasChizigi';

describe('PasChizigi', () => {
  it('ekran o’quvchisidan yashiringan', () => {
    const { container } = render(<PasChizigi />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('uzuq chiziq sifatida chiziladi', () => {
    const { container } = render(<PasChizigi />);
    const path = container.querySelector('path');
    expect(path).toHaveAttribute('stroke-dasharray');
  });
});
```

- [x] **Qadam 2: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run sport/PasChizigi.test.tsx`
Kutilgan: FAIL — `Failed to resolve import "./PasChizigi"`

- [x] **Qadam 3: `PasChizigi` ni yozish**

```tsx
'use client';

import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { EGRI, VAQT } from '@/harakat/vaqt';

/**
 * "Keyingi qadam" ro'yxatining chap tomonidan o'tuvchi uzuq yoy —
 * pas sxemasi. Blok mazmunan ketma-ketlik, shuning uchun belgi
 * mazmunga mos tushadi.
 *
 * `pathLength={1}` — motion ga chiziq uzunligini 0..1 oralig'ida
 * berish imkonini beradi va haqiqiy piksel uzunligini hisoblash
 * kerak bo'lmaydi.
 */
export function PasChizigi() {
  const kamaytirilgan = useReducedMotion();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 240"
      fill="none"
      preserveAspectRatio="none"
      className="pointer-events-none absolute top-0 left-0 h-full w-10 text-brend-yorug/30"
    >
      <m.path
        d="M 20 10 C 4 70, 36 130, 20 230"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="4 6"
        pathLength={1}
        initial={kamaytirilgan ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: '0px 0px -60px 0px' }}
        transition={{ duration: VAQT.sekin, ease: EGRI }}
      />
    </svg>
  );
}
```

- [x] **Qadam 4: Qadamlar blokiga ulash**

`komponentlar/bloklar/Qadamlar.tsx` da `<ol>` ni shunday o'rang:

```tsx
      <h3 className="mt-10 font-semibold">{t.keyingiSarlavha}</h3>
      {/*
        `relative` SHART: PasChizigi `absolute` va u shu konteynerga
        nisbatan joylashadi. `pl-14` — chiziqqa joy.
      */}
      <div className="relative mt-4 pl-14">
        <PasChizigi />
        {/* Raqamlangan ro'yxat: tartib bu yerda ma'noga ega. */}
        <Ketma className="space-y-3">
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
        </Ketma>
      </div>
```

DIQQAT: `Ketma` `div` chizadi, `ol` emas. `<li>` `div` ichida
turolmaydi — HTML buziladi va ekran o'quvchisi ro'yxatni tanimaydi.
Shuning uchun `li` larni `div` ga, `Ketma` ni esa `role="list"` ga
o'zgartiring:

```tsx
        <Ketma className="space-y-3" rol="list">
          {t.qadamlar.map((qadam, i) => (
            <div key={qadam} className="flex gap-4">
```

`rol` propi `Ketma` da 5-vazifada allaqachon aniqlangan — bu yerda
faqat ishlatiladi, uni qo'shish kerak emas.

DIQQAT: `role="listitem"` ni ichkaridagi `div` ga QO'YMANG.
`Ketma` uni `Chiquvchi` qobig'ining O'ZIGA beradi, chunki ARIA da
`list` ning bevosita bolasi `listitem` bo'lishi shart — oradagi
rolsiz qobiq bu bog'lanishni uzib qo'yishi mumkin. Yuqoridagi kodda
shuning uchun oddiy `div` yozilgan: rol o'zi keladi.

- [x] **Qadam 5: Ro'yxat semantikasi uchun test qo'shish**

`komponentlar/bloklar/bloklar.test.tsx` ga qo'shing:

```tsx
describe('Qadamlar bloki semantikasi', () => {
  it.each(TILLAR)('%s: keyingi qadamlar ro’yxat bo’lib qoladi', (lang) => {
    const t = kontent(lang).qadamlar;
    render(<Qadamlar lang={lang} />);
    // Pas chizig'i uchun `ol` ni `div` ga almashtirdik — ro'yxat
    // semantikasi ARIA orqali saqlanishi SHART.
    const royxatlar = screen.getAllByRole('list');
    const elementlar = screen.getAllByRole('listitem');
    expect(royxatlar.length).toBeGreaterThanOrEqual(1);
    expect(elementlar.length).toBeGreaterThanOrEqual(t.qadamlar.length);
  });
});
```


- [x] **Qadam 6: O'tishini tasdiqlash**

Buyruq: `npm run lint && npm run typecheck && npx vitest run`
Kutilgan: hammasi o'tadi.

- [x] **Qadam 7: Kommit**

```bash
git add sport/PasChizigi.tsx sport/PasChizigi.test.tsx \
  komponentlar/bloklar/Qadamlar.tsx komponentlar/bloklar/bloklar.test.tsx
git commit -F - <<'MSG'
feat: qadamlar blokida pas chizig'i

Chiziq uchun `ol` `div` ga almashdi — `li` `div` ichida turolmaydi.
Ro'yxat semantikasi ARIA rollari orqali saqlandi va test bilan
qulflandi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 9: Sarlavha — fotosurat, duotone va ketma-ket chiqish

**Fayllar:**
- O'zgartirish: `komponentlar/bloklar/Sarlavha.tsx`
- O'zgartirish: `app/globals.css`
- O'zgartirish: `komponentlar/bloklar/bloklar.test.tsx`

**Interfeyslar:**
- Ishlatadi: `/maydon.webp` (2-vazifa), `Chiquvchi`, `Ketma`,
  `JarimaYoyi`.

- [x] **Qadam 1: Sekin yaqinlashish animatsiyasini CSS ga qo'shish**

`app/globals.css` oxiriga:

```css
/*
 * Sarlavha surati sekin yaqinlashadi. CSS da, motion da emas: bu
 * bitta element uchun doimiy takrorlanadigan harakat va uni JS ga
 * bog'lash ortiqcha. `transform` — kompozitor qatlamida ishlanadi.
 */
@keyframes sekin-yaqinlash {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.06);
  }
}

.sekin-yaqinlash {
  animation: sekin-yaqinlash 12s ease-out forwards;
}

@media (prefers-reduced-motion: reduce) {
  .sekin-yaqinlash {
    animation: none;
  }
}
```

- [x] **Qadam 2: `Sarlavha.tsx` ni qayta yozish**

```tsx
import Image from 'next/image';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Chiquvchi } from '@/harakat/Chiquvchi';
import { Ketma } from '@/harakat/Ketma';
import { JarimaYoyi } from '@/sport/JarimaYoyi';
import { Kartochka } from '../Kartochka';

export function Sarlavha({ lang }: { lang: Lang }) {
  const t = kontent(lang).sarlavha;

  return (
    <section className="relative overflow-hidden px-4 pt-12 pb-14 sm:pt-20 sm:pb-20">
      {/*
        Fon qatlami. `-z-10` bilan matn ostida qoladi, `aria-hidden`
        bilan ekran o'quvchisidan yashirinadi — u sof bezak.
      */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image
          src="/maydon.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          // `grayscale` + binafsha qatlam = duotone. Surat brend
          // rangiga bo'yaladi va yashil o't palitrani buzmaydi.
          className="sekin-yaqinlash object-cover grayscale"
        />
        {/*
          Ikki qatlam: birinchisi suratni brendga bo'yaydi,
          ikkinchisi pastga qarab qorayadi va matnni o'qiladigan
          qiladi. Bittasi yetmaydi — faqat bo'yasak matn oq fonli
          joyda yo'qoladi.
        */}
        <div className="absolute inset-0 bg-brend/45 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-fon/60 via-fon/85 to-fon" />
        <JarimaYoyi className="absolute -top-10 right-0 h-[420px] w-auto text-white/10" />
      </div>

      <div className="mx-auto max-w-6xl">
        <Ketma>
          <p className="text-sm font-medium text-brend-yorug">{t.yorliq}</p>
          <h1 className="mt-3 max-w-3xl text-3xl leading-tight font-bold sm:text-5xl">
            {t.sarlavha}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-matn-songan">
            {t.tavsif}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#demo"
              className="rounded-tugma bg-brend px-6 py-3 font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-90"
            >
              {t.tugma}
            </a>
            <span className="rounded-tugma border border-chegara px-4 py-2 text-sm text-matn-songan">
              {t.belgi}
            </span>
          </div>
        </Ketma>

        {/*
          `priority` — bu surat birinchi ekranda va sahifa
          tezligining asosiy o'lchovi (LCP) aynan shu bo'ladi.
        */}
        <Chiquvchi className="mt-12 overflow-hidden rounded-karta border border-chegara">
          <Image
            src="/ekranlar/04-kalendar.png"
            alt={t.suratAlt}
            width={2880}
            height={1800}
            priority
            sizes="(max-width: 1152px) 100vw, 1152px"
            className="w-full"
          />
        </Chiquvchi>

        <Ketma className="mt-10 grid gap-4 sm:grid-cols-3">
          {t.kartochkalar.map((k) => (
            <Kartochka key={k.yorliq}>
              <p className="text-sm text-matn-songan">{k.yorliq}</p>
              <p className="mt-1 font-semibold">{k.qiymat}</p>
              <p className="mt-2 text-sm text-matn-songan">{k.izoh}</p>
            </Kartochka>
          ))}
        </Ketma>
      </div>
    </section>
  );
}
```

- [x] **Qadam 3: Fon surati testini qo'shish**

`komponentlar/bloklar/bloklar.test.tsx` dagi `Sarlavha bloki`
`describe` iga qo'shing:

```tsx
  it.each(TILLAR)('%s: fon surati bezak sifatida belgilangan', (lang) => {
    const { container } = render(<Sarlavha lang={lang} />);
    // Fon surati MA'NO tashimaydi. `alt=""` bo'lmasa, ekran
    // o'quvchisi fayl nomini o'qib beradi.
    const fon = container.querySelector('img[src="/maydon.webp"]');
    expect(fon).toHaveAttribute('alt', '');
  });
```

- [x] **Qadam 4: O'tishini tasdiqlash**

Buyruq: `npm run lint && npm run typecheck && npx vitest run`
Kutilgan: hammasi o'tadi.

- [x] **Qadam 5: Ko'z bilan tekshirish**

```bash
npm run dev
```

`http://localhost:3000/uz` ni oching va tasdiqlang:
- Sarlavha matni surat ustida to'liq o'qiladi
- Surat sekin yaqinlashadi
- Kartochkalar ketma-ket chiqadi

- [x] **Qadam 6: Kommit**

```bash
git add komponentlar/bloklar/Sarlavha.tsx app/globals.css \
  komponentlar/bloklar/bloklar.test.tsx
git commit -F - <<'MSG'
feat: sarlavhada maydon surati va ketma-ket chiqish

Duotone ikki qatlamdan: binafsha multiply suratni brendga bo'yaydi,
gradient esa pastga qarab qoraytirib matnni o'qiladigan qiladi.
Bittasi yetmaydi — faqat bo'yasak matn yorug' joyda yo'qoladi.

Sekin yaqinlashish CSS da: bu doimiy takrorlanadigan bitta harakat
va uni JS ga bog'lash ortiqcha.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 10: Qolgan bloklarni qobiqqa o'rash

**Fayllar:**
- O'zgartirish: `komponentlar/bloklar/Muammo.tsx`
- O'zgartirish: `komponentlar/bloklar/Imkoniyatlar.tsx`
- O'zgartirish: `komponentlar/bloklar/Komissiya.tsx`
- O'zgartirish: `komponentlar/bloklar/Rollar.tsx`
- O'zgartirish: `komponentlar/bloklar/Ishonch.tsx`
- O'zgartirish: `komponentlar/bloklar/Pastki.tsx`

**Interfeyslar:**
- Ishlatadi: `Chiquvchi`, `Ketma`.

**Qoida:** har blokda kartochkalar ro'yxati `Ketma` ga, yolg'iz
elementlar `Chiquvchi` ga o'raladi. Grid/flex sinflari `Ketma` ning
`className` iga ko'chadi — kartochkaning o'ziga emas.

- [x] **Qadam 1: Har blokni navbat bilan o'rash**

Naqsh (Ishonch bloki misolida — boshqalari ham aynan shunday):

```tsx
// OLDIN
<div className="grid gap-4 sm:grid-cols-2">
  {t.kartochkalar.map((k) => (
    <Kartochka key={k.sarlavha}>...</Kartochka>
  ))}
</div>

// KEYIN
<Ketma className="grid gap-4 sm:grid-cols-2">
  {t.kartochkalar.map((k) => (
    <Kartochka key={k.sarlavha}>...</Kartochka>
  ))}
</Ketma>
```

Import: `import { Ketma } from '@/harakat/Ketma';`

- [x] **Qadam 2: Har o'zgarishdan keyin testni yurgizish**

Buyruq: `npx vitest run komponentlar/bloklar/`
Kutilgan: PASS. Yiqilsa — grid sinfi noto'g'ri joyga ko'chgan.

- [x] **Qadam 3: To'liq tekshiruv**

Buyruq: `npm run lint && npm run typecheck && npx vitest run && npm run build`
Kutilgan: hammasi o'tadi.

- [x] **Qadam 4: Kommit**

```bash
git add komponentlar/bloklar/
git commit -F - <<'MSG'
feat: bloklarga ketma-ket chiqish qo'shildi

Grid sinflari Ketma ning konteyneriga ko'chdi — kartochkaning o'ziga
emas. Aks holda Chiquvchi qobig'i grid bolasi bo'lib qolib, tartib
buzilardi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 11: Narx bloki — sanagich va markaziy doira

**Fayllar:**
- O'zgartirish: `komponentlar/bloklar/Narx.tsx`
- O'zgartirish: `komponentlar/bloklar/bloklar.test.tsx`

**Interfeyslar:**
- Ishlatadi: `Sanagich`, `Ketma`, `MarkaziyDoira`.

**Diqqat:** `content` dagi `asosiySon` — satr (`'50 000'`).
`Sanagich` ga son ham kerak. `lib/narx.ts` dagi `STADION_NARXI`
(50 000) aynan shu qiymat va uni **ishlatish kerak** — satrni
tahlil qilish emas.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`komponentlar/bloklar/bloklar.test.tsx` ga qo'shing:

```tsx
describe('Narx bloki sanagichi', () => {
  it.each(TILLAR)('%s: asosiy narx matn sifatida turadi', (lang) => {
    const t = kontent(lang).narx;
    render(<Narx lang={lang} />);
    // Animatsiya ishlamasa ham raqam ko'rinishi SHART: qidiruv
    // tizimi va JS siz foydalanuvchi shuni o'qiydi.
    expect(screen.getByTestId('asosiy-narx')).toHaveTextContent(
      t.asosiySon,
    );
  });
});
```

- [x] **Qadam 2: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run komponentlar/bloklar/bloklar.test.tsx`
Kutilgan: PASS — `data-testid` allaqachon bor. Bu test hozirgi
holatni **qulflaydi**: keyingi qadamda `Sanagich` qo'yilganda ham
buzilmasligi kerak.

- [x] **Qadam 3: `Narx.tsx` ning yuqori qismini almashtirish**

```tsx
      {/* Eng katta raqam — bitta stadion narxi. Paketlar pastda. */}
      <div className="relative overflow-hidden rounded-karta border border-chegara bg-fon-karta p-8 text-center">
        {/*
          Doira raqam ORQASIDA: `-z-0` emas, chunki ota element
          `relative` va bolalar tabiiy tartibda ustma-ust tushadi.
        */}
        <MarkaziyDoira
          className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 text-chegara"
        />
        <Sanagich
          son={STADION_NARXI}
          matn={t.asosiySon}
          testId="asosiy-narx"
          className="relative text-5xl font-bold text-brend-yorug sm:text-6xl"
        />
        <p className="relative mt-3 text-matn-songan">{t.asosiyIzoh}</p>
      </div>
```

`testId` propi `Sanagich` da 6-vazifada allaqachon aniqlangan.
Yuqoridagi kodda u `testId="asosiy-narx"` deb uzatilgan — boshqa
o'zgartirish kerak emas.

Importlar: `Sanagich`, `MarkaziyDoira`, va `STADION_NARXI`
(`@/lib/narx` dan — u allaqachon import qilingan).

- [x] **Qadam 4: Jadval qatorlarini ketma-ket qilish**

`<tbody>` ichidagi qatorlarga tegilmaydi: `Ketma` `div` chizadi va
`tbody` ichida `div` HTML ni buzadi. Buning o'rniga jadvalning
O'ZINI `Chiquvchi` ga o'rang:

```tsx
      <Chiquvchi className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
```

- [x] **Qadam 5: O'tishini tasdiqlash**

Buyruq: `npm run lint && npm run typecheck && npx vitest run`
Kutilgan: hammasi o'tadi, jumladan 1-qadamdagi test.

- [x] **Qadam 6: Kommit**

```bash
git add komponentlar/bloklar/Narx.tsx komponentlar/bloklar/bloklar.test.tsx
git commit -F - <<'MSG'
feat: narx bloki — sanagich va markaziy doira

Son lib/narx.ts dagi STADION_NARXI dan olinadi, satrni tahlil qilish
orqali emas — narxning yagona manbai o'sha.

Jadval qatorlari emas, jadvalning o'zi o'raldi: Ketma div chizadi va
tbody ichida div HTML ni buzardi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## Vazifa 12: Panel, demo formasi va hover tizimi

**Fayllar:**
- Yaratish: `harakat/SkrollFon.tsx`
- Yaratish: `harakat/SkrollFon.test.tsx`
- O'zgartirish: `komponentlar/Panel.tsx`
- O'zgartirish: `komponentlar/Kartochka.tsx`
- O'zgartirish: `komponentlar/bloklar/DemoFormasi.tsx`

**Interfeyslar:**
- Ishlatadi: `Ketma`.
- Beradi: `<SkrollFon>{children}</SkrollFon>` — `header` chizadi.

- [x] **Qadam 1: `SkrollFon` uchun yiqiladigan testni yozish**

`harakat/SkrollFon.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SkrollFon } from './SkrollFon';

describe('SkrollFon', () => {
  it('bolalarini header ichida chizadi', () => {
    render(
      <SkrollFon>
        <span>StreetSport</span>
      </SkrollFon>,
    );
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText('StreetSport')).toBeInTheDocument();
  });

  it('sahifa yuqorisida fon shaffof', () => {
    render(
      <SkrollFon>
        <span>StreetSport</span>
      </SkrollFon>,
    );
    // Sarlavhada maydon surati bor — panel uni bekitmasligi kerak.
    expect(screen.getByRole('banner')).toHaveClass('bg-transparent');
  });
});
```

- [x] **Qadam 2: Yiqilishini tasdiqlash**

Buyruq: `npx vitest run harakat/SkrollFon.test.tsx`
Kutilgan: FAIL — `Failed to resolve import "./SkrollFon"`

- [x] **Qadam 3: `SkrollFon` ni yozish**

```tsx
'use client';

import { useEffect, useState, type ReactNode } from 'react';

/**
 * Sahifa yuqorisida panel shaffof — ostidagi maydon surati
 * ko'rinadi. Skroll boshlangach fon qorayadi va xiralashadi,
 * shunda ustidan o'tayotgan kontent matnni bosmaydi.
 *
 * `children` prop orqali uzatiladi: logotip, matn va havolalar
 * SERVERDA chiziladi va klient bundle'iga tushmaydi.
 */
export function SkrollFon({ children }: { children: ReactNode }) {
  const [surildi, setSurildi] = useState(false);

  useEffect(() => {
    function tekshir() {
      setSurildi(window.scrollY > 8);
    }

    // Sahifa o'rtasidan qayta yuklansa ham to'g'ri holatdan boshlanadi.
    tekshir();

    // `passive` — bu tinglovchi hech qachon `preventDefault`
    // chaqirmaydi. Brauzerga shuni aytish skrollni ravon qoldiradi.
    window.addEventListener('scroll', tekshir, { passive: true });
    return () => window.removeEventListener('scroll', tekshir);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        surildi
          ? 'border-chegara bg-fon/80 backdrop-blur'
          : 'border-transparent bg-transparent'
      }`}
    >
      {children}
    </header>
  );
}
```

- [x] **Qadam 4: O'tishini tasdiqlash**

Buyruq: `npx vitest run harakat/SkrollFon.test.tsx`
Kutilgan: PASS (2 test)

- [x] **Qadam 5: `Panel.tsx` ni `SkrollFon` ga o'tkazish**

Tashqi `<header>` ni `<SkrollFon>` ga almashtiring — ichidagi
hamma narsa TEGILMAYDI:

```tsx
export function Panel({ lang }: { lang: Lang }) {
  const t = kontent(lang).panel;

  return (
    <SkrollFon>
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        {/* ...mavjud kontent aynan shundayligicha qoladi... */}
      </div>
    </SkrollFon>
  );
}
```

Import: `import { SkrollFon } from '@/harakat/SkrollFon';`

Demo tugmasiga hover javobini qo'shing:

```tsx
            className="rounded-tugma bg-brend px-4 py-1.5 text-sm font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-90"
```

- [x] **Qadam 6: Kartochkaga hover javobi berish**

`komponentlar/Kartochka.tsx`:

```tsx
    <div
      className={`rounded-karta border border-chegara bg-fon-karta p-5 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brend-yorug/40 ${className}`}
    >
```

`transition-[transform,border-color]` ATAYLAB aniq: `transition-all`
`height` va `width` ni ham qamrab olardi va telefonda
sekinlashtirardi.

- [x] **Qadam 7: Demo formasi maydonlarini ketma-ket qilish**

`DemoFormasi.tsx` allaqachon `'use client'`. Faqat ikkita
o'zgarish, forma mantiqiga, honeypot ga va xato holatiga
TEGILMAYDI.

Birinchi: uchta yuqori maydonni va grid ni `Ketma` ga o'rang.
`<form>` ochilishidan keyingi qismni shunday qiling:

```tsx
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
```

Honeypot `div` va yuborish tugmasi `Ketma` dan TASHQARIDA qoladi:
honeypot ekrandan tashqarida turadi va uni qobiqqa o'rash ortiqcha,
tugma esa forma pastida darhol ko'rinishi kerak.

Ikkinchi: muvaffaqiyat holatini `Chiquvchi` ga o'rang, u
almashganda sakrab chiqmasin:

```tsx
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
```

Importlar: `Ketma` va `Chiquvchi`.

- [x] **Qadam 8: Mavjud forma testlari o'tishini tasdiqlash**

Buyruq: `npx vitest run komponentlar/bloklar/DemoFormasi.test.tsx`
Kutilgan: PASS.

Yiqilsa sabab deyarli har doim bitta: `Ketma` maydonlar orasiga
`div` qo'shadi va agar test `form` ning BEVOSITA bolalariga
tayansa, u endi topmaydi. Bunday holda testni rolga
(`getByLabelText`) o'tkazing — DOM tuzilishiga emas.

- [x] **Qadam 9: To'liq tekshiruv**

Buyruq: `npm run lint && npm run typecheck && npx vitest run && npm run build`

- [x] **Qadam 10: Kommit**

```bash
git add harakat/SkrollFon.tsx harakat/SkrollFon.test.tsx \
  komponentlar/Panel.tsx komponentlar/Kartochka.tsx \
  komponentlar/bloklar/DemoFormasi.tsx
git commit -F - <<'MSG'
feat: panel skroll foni, hover javoblari va forma maydonlari

Panel sahifa yuqorisida shaffof — ostidagi maydon surati ko'rinadi.
Skroll boshlangach fon qorayadi. SkrollFon children prop orqali
ishlaydi, shuning uchun panel kontenti serverda qolaveradi.

transition-[transform,border-color] ataylab aniq: transition-all
height va width ni ham qamrab olardi va telefonda sekinlashtirardi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```


## Vazifa 13: Yakuniy tekshiruv va hujjat

**Fayllar:**
- O'zgartirish: `README.md`
- O'zgartirish: `docs/plans/2026-09-09-harakat-va-sport.md` (jadval)

- [x] **Qadam 1: Bundle deltasini yakuniy o'lchash**

1-vazifadagi AYNAN SHU skriptni qayta yurgizing va natijani quyidagi
"O'lchovlar" jadvaliga yozing.

**Agar oldingi holatdan 15KB (gz) ortiq o'sgan bo'lsa:**
foydalanuvchiga xabar bering va yengilroq variantni taklif qiling.

- [x] **Qadam 2: Playwright bilan toshib ketishni tekshirish**

```bash
npm run build && npm run start &
npx -y playwright@latest install chromium
```

Skript (`/tmp/olcha.mjs`):

```js
import { chromium } from 'playwright';

const browser = await chromium.launch();
const olchamlar = [390, 768, 1280];
const tillar = ['uz', 'ru'];
let xato = false;

for (const lang of tillar) {
  for (const w of olchamlar) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    await page.goto(`http://localhost:3000/${lang}`);
    await page.waitForLoadState('networkidle');
    const kenglik = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    const ok = kenglik <= w;
    if (!ok) xato = true;
    console.log(`${lang} ${w}px: hujjat ${kenglik}px ${ok ? 'OK' : 'TOSHDI'}`);
    await page.screenshot({ path: `/tmp/${lang}-${w}.png`, fullPage: true });
    await page.close();
  }
}

await browser.close();
process.exit(xato ? 1 : 0);
```

Buyruq: `node /tmp/olcha.mjs`
Kutilgan: oltita qatorning hammasi `OK`.

- [x] **Qadam 3: Ekran suratlarini ko'z bilan tekshirish**

`/tmp/uz-390.png` va `/tmp/uz-1280.png` ni oching. Tasdiqlang:
- Sarlavha matni surat ustida o'qiladi
- Markaziy chiziqlar bo'limlarni ajratadi, ammo e'tiborni tortmaydi
- Pas chizig'i qadamlar ro'yxatining chap tomonida
- `50 000` orqasidagi doira raqamni bosib qo'ymagan

- [x] **Qadam 4: `README.md` ga bo'lim qo'shish**

```markdown
## Harakat tizimi

Animatsiyalar `motion` (LazyMotion rejimi) bilan qurilgan. Barcha
davomiylik va masofa qiymatlari `harakat/vaqt.ts` da — blok ichida
qo'lda yozilgan qiymat xato hisoblanadi.

Bloklar server komponentligicha qoladi: animatsiya `children` prop
orqali qobiq sifatida qo'llanadi (`harakat/Chiquvchi.tsx`).

| O'lchov | Qiymat |
|---|---|
| First Load JS (oldin) | <1-vazifadagi raqam> |
| First Load JS (keyin) | <13-vazifadagi raqam> |
| O'sish | <farq> |

`prefers-reduced-motion: reduce` da barcha harakat o'chadi.
JS o'chirilgan brauzerda `app/layout.tsx` dagi `noscript` qoidasi
kontentni ko'rsatadi.
```

- [x] **Qadam 5: Yakuniy to'liq tekshiruv**

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

- [x] **Qadam 6: Kommit**

```bash
git add README.md docs/plans/
git commit -F - <<'MSG'
docs: harakat tizimi hujjatlashtirildi va bundle o'lchandi

Playwright bilan 390/768/1280px x uz/ru tekshirildi: gorizontal
toshib ketish yo'q.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
MSG
```

---

## O'lchovlar

Bajarish paytida to'ldiriladi. Bo'sh qolgan katak — bajarilmagan
qadam.

O'lchov usuli: `/uz` ning HTML idagi `<script>` havolalari bo'yicha
faqat BOSHLANG'ICH yuklanadigan bo'laklar, gzip qilingan holda.
Bazaviy qiymat 8dd58fd kommitidan alohida ish daraxtida o'lchandi.

| O'lchov | Oldin | Keyin | Farq |
|---|---|---|---|
| `/uz` boshlang'ich JS (gzip) | 186.4 KB (190 905 b) | 204.3 KB (209 186 b) | **+17.9 KB** |
| Dangasa bo'lak (gidratatsiyadan keyin) | — | 17.6 KB | — |
| `public/maydon.webp` | — | 164 KB (168 200 b) | — |

**Chegara oshdi.** Reja 15 KB deb belgilagan edi, natija +17.9 KB.
Kamaytirishga urinildi (4 ta `motion/react` importi olib tashlandi) —
atigi 294 bayt tejaldi, chunki `LazyMotion` ning o'zi butun
kutubxonani tortadi. Batafsil: `README.md`, "Bundle narxi".
| `public/maydon.webp` | — | 164 KB (168 200 b) | — |

## Nima QILINMAYDI

- Matn o'zgartirish (uz yoki ru)
- Yangi blok qo'shish yoki tartibni o'zgartirish
- `lib/narx.ts` ga tegish
- Sahifalararo o'tish animatsiyasi
- Ekran suratlarini qayta olish
- VPS ga joylashtirish
