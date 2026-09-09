# Landing — harakat va sport identikligi

**Sana:** 09.09.2026
**Holat:** dizayn tasdiqlangan, implementatsiya boshlanmagan
**Oldingi spec:** `docs/specs/2026-09-07-landing-design.md`

---

## 1. Nima uchun

Landing ishlab turibdi va vazifasini bajaradi: matn aniq, tuzilma
mantiqiy, tezligi yaxshi. Ikkita kamchilik bor.

**Birinchi — sayt sportga tegishli ekani ko'rinmaydi.** Logotip va
adminka ekran suratlaridan boshqa hech qanday vizual belgi yo'q.
Rangi va tipografiyasi bilan bu buxgalteriya dasturi ham,
CRM ham bo'lishi mumkin. Stadion egasi havolani ochganda birinchi
soniyada "bu meniki" degan tanish hissi bo'lishi kerak.

**Ikkinchi — sahifa qimirlamaydi.** Bitta ham o'tish, chiqish yoki
javob yo'q. Sotuv sahifasi uchun bu "tashlab ketilgan" taassurot
beradi.

Bu spec shu ikkisini yopadi.

## 2. Chegaralar

Matn o'zgarmaydi. Tuzilma o'zgarmaydi. Bloklar tartibi o'zgarmaydi.
`lib/narx.ts` dagi narx mantiqiga tegilmaydi. Bu ish faqat
**vizual qatlam** — mavjud kontentning ustiga.

Rus tilidagi matnni foydalanuvchi hali ko'rib chiqmagan; bu ish uni
kutmaydi, chunki matnga tegmaydi.

## 3. Tasdiqlangan qarorlar

09.09.2026 da tanlandi:

1. **Sport identikligi ikki yo'l bilan**: sarlavhada haqiqiy
   fotosurat, qolgan joylarda grafik belgilar.
2. **Fotosurat — bepul stok** (Unsplash/Pexels), sotib olinmaydi va
   foydalanuvchidan so'ralmaydi.
3. **Animatsiya `motion` kutubxonasi bilan** (v13.2.0). CSS-only
   variant taklif qilindi va rad etildi.
4. **Daraja: o'rtacha** — jonli, lekin jiddiy. Xaridor tadbirkor.
5. **Arxitektura: markaziy harakat tizimi** — qayta ishlatiladigan
   primitivlar, bloklar server komponentligicha qoladi.

---

## 4. Asosiy texnik prinsip

Odatda `motion` ishlatilgan blok `'use client'` ga aylanadi va uning
butun HTML'i JS bo'lib brauzerga ketadi. Bu landing uchun qimmat:
hozir sahifa deyarli butunlay serverda chiziladi.

Yechim — animatsiyani **qobiq** sifatida yozish:

```tsx
// Chiquvchi ichida faqat harakat mantiqi bor
<Chiquvchi>
  <Kartochka>...</Kartochka>   {/* serverda chiziladi */}
</Chiquvchi>
```

`children` prop orqali uzatilgan element klient chegarasidan tashqarida
qoladi — React uni serverda chizib, tayyor holda uzatadi. Shu sabab
birorta blokka ham YANGI `'use client'` qo'shilmaydi.

`DemoFormasi` va `TilAlmashtirgich` allaqachon klient komponent va
shundayligicha qoladi — ular animatsiyadan oldin ham interaktiv edi.

**Tekshiruv:** implementatsiyadan keyin `.next` chiqishida blok
matnlari klient bundle'ida bo'lmasligi kerak.

---

## 5. Sport identikligi

### 5.1. Sarlavhadagi fotosurat

**Muammo:** o't yashil, brend fon quyuq binafsha (`#130726`). Tabiiy
holidagi maydon surati palitrani buzadi.

**Yechim:** duotone. Surat brend binafshasiga bo'yaladi, faqat maydon
oq chiziqlari va projektor yorug'ligi ochiq qoladi. Ustida
`#130726` dan shaffofga vertikal gradient — matn har qanday holatda
o'qiladi.

**Surat talablari:**

- Kechki yoki sun'iy yoritilgan maydon (quyuq fonga mos tushadi)
- Odam yuzi tanib bo'ladigan darajada ko'rinmasligi kerak
- Unsplash yoki Pexels litsenziyasi (tijorat uchun ochiq, atribut
  talab qilinmaydi)
- Yakuniy hajm: WebP, 200KB dan oshmasin

**Tanlash usuli:** 3-4 nomzod yuklanadi, duotone qo'llangan holda,
haqiqiy sarlavha matni bilan yonma-yon ko'rsatiladi. Foydalanuvchi
tanlaydi. Ko'rmasdan tanlash ma'nosiz.

### 5.2. Grafik belgilar

Daraja "jiddiy" bo'lgani uchun belgilar bezak emas, **struktura**
vazifasini bajaradi.

| Belgi | Joyi | Nima qiladi |
|---|---|---|
| Markaziy chiziq | `Bolim.tsx` ning yuqori qismida | Ingichka chiziq, o'rtasida doira. `--color-chegara` rangida. Bitta joyda qo'shiladi va `Bolim` ishlatadigan HAR bir blokda avtomatik paydo bo'ladi. Sarlavha `Bolim` ishlatmaydi — unda chiziq bo'lmaydi, kerak ham emas. |
| Jarima yoyi | Sarlavha foni | Surat ustida juda xira SVG |
| Pas chizig'i | Qadamlar bloki | Qadamlar orasida uzuq chiziqli yoy. Blok mazmunan ketma-ketlik — belgi mazmunga mos. |
| Markaziy doira | Narx bloki | `50 000` orqasida xira doira, raqamni nishonga o'xshatadi |

Kartochkalarga belgi qo'yilmaydi: o'nlab kartochkada takrorlansa
shovqin bo'ladi.

### 5.3. QILINMAYDI

To'p emoji. Uchayotgan to'plar. Yashil rang qo'shish. Sport shrifti
(Bebas Neue va o'xshashlari). Qiyshaytirilgan bloklar. Bularning
hammasi arzon reklama hissini beradi.

---

## 6. Harakat tizimi

### 6.1. Fayl tuzilishi

```
harakat/
  vaqt.ts              YAGONA manba: davomiylik, egri, masofa
  HarakatProvider.tsx  LazyMotion qobig'i, layout'da bir marta
  Chiquvchi.tsx        skrollda chiqish, children slot
  Ketma.tsx            ro'yxatlar uchun ketma-ket chiqish
  Sanagich.tsx         raqam sanash
sport/
  MarkaziyChiziq.tsx   bo'lim ajratgichi (server)
  JarimaYoyi.tsx       sarlavha foni (server)
  MarkaziyDoira.tsx    narx orqasida (server)
  PasChizigi.tsx       qadamlar yoyi (klient — chiziladi)
```

### 6.2. `vaqt.ts` — tizimning yuragi

```ts
export const VAQT = { tez: 0.2, odatiy: 0.5, sekin: 0.8 } as const;
export const EGRI = [0.16, 1, 0.3, 1] as const;
export const MASOFA = 24;   // px — pastdan qancha ko'tariladi
export const ORALIQ = 0.06; // s — ketma-ketlik oralig'i
```

O'nta blok bir xil his berishining yagona sababi shu: raqamlar bitta
joyda. Blok ichida qo'lda yozilgan davomiylik — xato.

### 6.3. Blok bo'yicha

| Blok | Harakat |
|---|---|
| Panel | Skroll boshlanganda fon xiralashadi |
| Sarlavha | Surat sekin yaqinlashadi (12s, bir marta); yorliq → sarlavha → tavsif → tugma ketma-ket; ekran surati pastdan ko'tariladi |
| Muammo, Imkoniyatlar, Rollar, Ishonch | Sarlavha chiqadi, kartochkalar `ORALIQ` bilan ketma-ket |
| Komissiya | Sarlavha va matn chiqadi |
| Narx | `50 000` nolgan sanaladi (~0.9s); tarif jadvali qatorlari ketma-ket; markaziy doira ochiladi |
| Qadamlar | Pas chizig'i chiziladi, qadamlar chiziq bo'ylab navbat bilan |
| Demo formasi | Maydonlar ketma-ket; tugma bosilganda javob beradi; muvaffaqiyat holati silliq almashadi |
| Pastki | Oddiy ochilish |
| Tugma va kartochkalar | Hover — 2px ko'tariladi, chegara yorishadi |

Hammasi `once: true`: pastga-yuqoriga skroll qilganda qayta
o'ynamaydi.

### 6.4. Ikki qattiq qoida

**Faqat `transform` va `opacity`.** Bular kompozitor qatlamida
ishlanadi va sahifani qayta hisoblashga majburlamaydi. `height`,
`top`, `margin` animatsiyasi telefonda darrov sekinlashtiradi.

**Kontent hech qachon ko'rinmay qolmaydi.** `motion` boshlang'ich
holatni (`opacity: 0`) server HTML'iga ham yozadi — JS yuklanmasa
sahifa bo'sh qoladi. Shuning uchun majburiy ko'rsatuvchi uslub:

```html
<noscript><style>
  [data-chiquvchi]{opacity:1!important;transform:none!important}
</style></noscript>
```

Bu JS **o'chirilgan** holatni yopadi. JS yuklanib keyin **xato
bersa**, kontent baribir yashirin qoladi — bu to'liq yopilmaydi va
qabul qilingan xavf.

`prefers-reduced-motion`: `useReducedMotion()` orqali harakat
butunlay o'chadi, kontent joyida turadi.

---

## 7. Sinov

Mavjud 6 ta test fayli o'tishda davom etishi **shart**. Ustiga
qo'shiladi:

1. **Sanagich** — animatsiyasiz ham yakuniy raqamni matn sifatida
   beradi (qidiruv tizimi va JS'siz foydalanuvchi uchun)
2. **`prefers-reduced-motion`** — `matchMedia` soxtalashtirilib,
   transform qo'llanmasligi tekshiriladi
3. **`noscript` qoidasi** — HTML chiqishida mavjudligi
4. **Bundle o'lchovi** — `next build` chiqishi oldin/keyin
   solishtiriladi va README ga yoziladi
5. **Playwright** — 390/768/1280px × uz/ru: gorizontal toshib ketish
   yo'qligi, sarlavha matni surat ustida o'qilishi

### O'lchanmagan da'vo yo'q

`LazyMotion` bundle'ni ~6KB ga tushiradi degan taxmin bor, lekin bu
**o'lchanmagan**. Implementatsiya paytida haqiqiy delta o'lchanadi va
qanday chiqsa shunday yoziladi. Agar First Load JS 15KB (gz) dan
ortiq o'ssa, foydalanuvchiga alohida xabar qilinadi va yengilroq
variant qayta muhokama qilinadi.

---

## 8. Bu ishda QILINMAYDI

- Matn o'zgartirish (uz yoki ru)
- Yangi blok qo'shish yoki tartibni o'zgartirish
- Narx mantiqiga tegish
- Sahifalararo o'tish animatsiyasi (bitta sahifa bor)
- Ekran suratlarini qayta olish (alohida ish)
- VPS ga joylashtirish (alohida ish)
