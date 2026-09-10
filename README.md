# StreetSport landing

Sotuv sayti: mahsulot nima ekani, kimga mo'ljallangani, narxi va demo
so'rovi formasi. O'zbek va rus tillarida.

## Ishga tushirish

```bash
npm ci
cp .env.example .env.local
npm run dev
```

`.env.local` da localga moslang:

```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SAYT_URL=http://localhost:3000
```

`http://localhost:3000` — `/uz` ga yo'naltiradi.

**Forma ishlashi uchun** backend ham ishlab turishi kerak
(`street-sport-back-api`, `npm run start:dev`, 3001-port) va uning
`.env` idagi `CORS_ORIGINS` ga `http://localhost:3000` qo'shilgan
bo'lishi shart. Aks holda brauzer so'rovni CORS'da to'sadi va forma
"Yuborib bo'lmadi" deydi.

## Buyruqlar

| Buyruq              | Ish                        |
| ------------------- | -------------------------- |
| `npm run dev`       | Ishlab chiqish serveri     |
| `npm run build`     | Ishlab chiqarish qurilishi |
| `npm test`          | Testlar                    |
| `npm run typecheck` | Tiplar                     |
| `npm run lint`      | oxlint                     |
| `npm run format`    | prettier                   |

`npm install` `Cannot read properties of null (reading 'edgesOut')`
bilan yiqilsa — bu npm 10 dagi nuqson. `npx npm@11 install` ishlaydi.

## Matnni o'zgartirish

Barcha matn `content/uz.ts` va `content/ru.ts` da. Shakl
`content/types.ts` da belgilangan: bir tilga maydon qo'shib
ikkinchisida unutilsa, `npm run typecheck` yiqiladi.

Apostrof — ASCII `'` (loyihaning qolgan qismi ham shunday). Matn ichida
apostrof bo'lsa, satrni qo'sh qo'shtirnoqqa oling: `"Demo ko'rish"`.

## Narx

`lib/narx.ts` — tarif jadvali va hisob qoidasi. Sahifadagi raqamlar shu
fayldan keladi, qo'lda yozilmaydi. Ikkita test qoidani qo'riqlaydi:
to'lov hech qachon "har biri 50 000" dan qimmat bo'lmaydi va stadion
qo'shilganda kamaymaydi.

## Yuritish

```bash
export NEXT_PUBLIC_API_URL=https://ss-api.noventer.uz
export NEXT_PUBLIC_SAYT_URL=https://streetsport.uz
docker compose -f docker-compose.prod.yml up -d --build
```

**`NEXT_PUBLIC_*` qurilish PAYTIDA kodga yoziladi.** Ular `environment:`
orqali berilmaydi — build-arg sifatida keladi. Manzil o'zgarsa
konteynerni QAYTA QURISH kerak, qayta ishga tushirish yetmaydi.

To'g'ri yozilganini tekshirish (javob siqilgan bo'lgani uchun
`--compressed` SHART):

```bash
curl -s --compressed http://localhost:3000/uz \
  | grep -oE '/_next/static/chunks/[^"]*\.js' | sort -u \
  | xargs -I{} curl -s --compressed http://localhost:3000{} \
  | grep -c 'ss-api'
```

Noldan katta bo'lishi kerak. Nol bo'lsa — build-arg uzatilmagan.

Konteyner faqat `127.0.0.1:3000` ga bog'lanadi; tashqariga nginx
chiqaradi — API va adminka bilan bir xil naqsh.

**Serverda `CORS_ORIGINS` ni ham yangilang:** backend `.env` iga
landing domenini qo'shing, aks holda forma ishlamaydi.

## Harakat tizimi

Animatsiyalar `motion` (LazyMotion rejimi) bilan qurilgan. Barcha
davomiylik, egri chiziq va masofa qiymatlari `harakat/vaqt.ts` da —
blok ichida qo'lda yozilgan qiymat xato hisoblanadi, chunki o'nta
blok bir xil his berishi aynan shu jadvalga tayanadi.

Bloklar SERVER komponentligicha qoladi: animatsiya `children` prop
orqali qobiq sifatida qo'llanadi (`harakat/Chiquvchi.tsx`). Blokni
`'use client'` qilish o'rniga uni qobiqqa o'rash kerak — aks holda
blok matni klient bundle'iga tushadi.

### Fayllar

| Fayl                          | Vazifasi                                       |
| ----------------------------- | ---------------------------------------------- |
| `harakat/vaqt.ts`             | Davomiylik, egri, masofa — yagona manba        |
| `harakat/kuzatuv.ts`          | `prefers-reduced-motion` va ko'rinish kuzatuvi |
| `harakat/HarakatProvider.tsx` | `LazyMotion` qobig'i, ildiz layoutda           |
| `harakat/Chiquvchi.tsx`       | Skrollda chiqish                               |
| `harakat/Ketma.tsx`           | Ro'yxatlar uchun ketma-ket chiqish             |
| `harakat/Sanagich.tsx`        | Raqamni nolgan sanash                          |
| `harakat/SkrollFon.tsx`       | Panel foni: yuqorida shaffof, skrollda quyuq   |
| `sport/*.tsx`                 | Maydon chiziqlari — SVG belgilar               |

### Bundle narxi

`/uz` sahifasi boshlang'ich yuklaydigan JS, gzip qilingan holda:

|                                        | Hajm         |
| -------------------------------------- | ------------ |
| Harakat tizimisiz                      | 186.4 KB     |
| Harakat tizimi bilan                   | 204.3 KB     |
| **O'sish**                             | **+17.9 KB** |
| Dangasa bo'lak (gidratatsiyadan keyin) | 17.6 KB      |

O'lchash usuli — `/uz` HTML idagi `<script>` havolalari bo'yicha
bo'laklarni gzip qilib qo'shish. `next build` chiqishida Next 16 da
hajm ustuni yo'q.

`LazyMotion` ning kichik rejimi ishlatilgan, lekin uning o'zi
`motion/react` dan keladi va o'sha import butun kutubxonani
boshlang'ich bo'lakka tortadi. Buni kamaytirishga urinildi:
`useReducedMotion` va `useInView` o'zimizniki qilib yozildi va
`motion/react` dan to'rtta import olib tashlandi — natija atigi
**294 bayt**. `framer-motion/m` da `LazyMotion` yo'q, ya'ni to'liq
kirish nuqtasini chetlab o'tish yo'li topilmadi.

Bundle ni jiddiy kamaytirishning yagona yo'li — `motion` dan voz
kechib, chiqish animatsiyalarini CSS va `IntersectionObserver` bilan
yozish (`harakat/kuzatuv.ts` dagi `useKorindi` allaqachon tayyor).
Bu ~18 KB ni deyarli nolga tushirardi.

### Kirish imkoniyati

- `prefers-reduced-motion: reduce` da barcha harakat o'chadi va
  kontent darhol joyida turadi.
- JS o'chirilgan brauzerda `app/layout.tsx` dagi `noscript` qoidasi
  kontentni ko'rsatadi. Diqqat: bu JS O'CHIRILGAN holatni yopadi;
  JS yuklanib keyin XATO bersa, kontent yashirin qoladi — buni
  to'liq yopib bo'lmaydi.

### Tekshirish

`next start` `output: standalone` bilan ISHLAMAYDI. To'g'ri usul:

```bash
npm run build
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
PORT=3100 node .next/standalone/server.js
```

Skroll bilan tekshirganda kuzatgichga ulgurish uchun har qadamda
~300ms kutish kerak — tezroq surilsa, animatsiya ishga tushmay
qoladi va o'lchov yolg'on "yashirin" ko'rsatadi.

## Domenga ko'chirishda

`streetsport.uz` ga o'tganda uchtasi birga o'zgaradi: DNS, sertifikat va
`CORS_ORIGINS`. Adminka bilan API bir xil asosiy domenda qolishi shart —
refresh cookie'si `sameSite: lax` bilan qo'yiladi.
