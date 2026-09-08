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

## Domenga ko'chirishda

`streetsport.uz` ga o'tganda uchtasi birga o'zgaradi: DNS, sertifikat va
`CORS_ORIGINS`. Adminka bilan API bir xil asosiy domenda qolishi shart —
refresh cookie'si `sameSite: lax` bilan qo'yiladi.
