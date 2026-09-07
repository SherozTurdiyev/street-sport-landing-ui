# StreetSport landing — dizayn

**Sana:** 07.09.2026
**Holat:** dizayn tasdiqlangan, implementatsiya boshlanmagan

---

## 1. Nima uchun

Mahsulot tayyor va VPS da ishlayapti (`ss-admin.noventer.uz`,
`ss-api.noventer.uz`). Lekin sotish uchun **ko'rsatadigan joy yo'q**:
22 sahifalik PDF taqdimot bor, uni esa faqat qo'lga tutqazish mumkin.

Landing shu bo'shliqni yopadi: stadion egasi havolani ochib,
mahsulot nima ekanini, kimga mo'ljallanganini va qanchaga
tushishini **o'zi** o'qiy oladi, keyin demo so'raydi.

Bu — mijozlarga qaragan saytning **birinchi bosqichi**. Keyingi
bosqichda shu loyihada ochiq bron sayti davom ettiriladi (§11), va
freymvork aynan shu sababdan tanlangan.

## 2. Tasdiqlangan qarorlar (07.09.2026)

| Savol | Qaror |
|---|---|
| Maqsad | Demo so'rovi formasi. Ochiq demo akkaunt YO'Q |
| Narx | Sahifada aniq raqam bilan ko'rsatiladi |
| Til | O'zbek (standart) + rus |
| Forma qayerga | Backenddagi yangi jadvalga |
| Spamga qarshi | Honeypot (captcha emas) |
| Freymvork | Next.js |
| Domen | Hozircha localda; ko'chirish oxirida |

## 3. Kimga sotiladi va nima bilan farq qiladi

**Auditoriya:** Toshkentdagi 5x5 va shunga o'xshash sport maydonlari
egalari. Bitta maydondan tarmoqqacha. Odatda telefondan o'qiydi,
dasturiy ta'minot sotib olishga o'rganmagan.

**Raqobat:** PlaymatchB2B va SportUp — ikkalasi ham **marketplace**.
Mijoz ularning ilovasidan maydon topadi; egasi uchun ro'yxatdan o'tish
bepul, pul komissiyadan keladi.

**StreetSport boshqa narsa sotadi.** U talab keltirmaydi — u ichki
ishni yuritadi: kassa, smena, xodim ruxsati, hisobot, audit izi.

Bu farq sahifada **alohida blok** bo'lib turishi shart (§6, 4-blok).
Aytilmasa, mijoz bizni marketplace bilan solishtirib "nega pul
to'layman, u yerda bepul-ku?" deb so'raydi va javob topmaydi.

Formula:

> Biz sizning mijozingizni o'zimizga olmaymiz va bronlardan foiz
> ushlamaymiz. Biz sizning ichki ishingizni yuritamiz.

## 4. Texnik tuzilma

**Stek:** Next.js 16.3 (App Router), React 19.2, TypeScript,
Tailwind 4.3.

**Nima uchun Next.js, Astro emas.** Faqat landing uchun Astro
yengilroq bo'lardi (nol JavaScript, ichida tayyor i18n). Lekin
keyingi bosqichda shu loyihada **ochiq bron sayti** qilinadi — u
allaqachon ilova va server tomonda chizishni talab qiladi. Astro'dan
ko'chirish keraksiz ish bo'lardi.

**Yuritish: Node server konteynerda**, statik eksport emas. Sabab
o'sha: statik eksportga qamalib qolsak, bron sayti kelganda deploy
qayta quriladi. API bilan bir xil naqsh — o'z `Dockerfile` i, nginx
oldida proksi.

**Ko'rinish:** o'z marketing dizayni. Adminka antd'da, landing esa
unga o'xshamasligi kerak. Umumiy narsa faqat logo va brend rangi
(`#5a00db`).

### Ikki til

`app/[lang]/` segmenti: `/uz/...` va `/ru/...`. `uz` — standart.

Matnlar **tiplashtirilgan TS fayllarida**, JSON'da emas:

```
content/uz.ts
content/ru.ts
content/types.ts   ← yagona manba
```

Sabab: o'zbekchaga yangi matn qo'shib ruschasini unutilsa, TypeScript
buni **qurilish paytida** ushlaydi. JSON'da bu jimgina bo'sh joy
bo'lib qolar va saytda yarim tarjima ko'rinardi.

**Ruscha matn** — birinchi variantni men tayyorlayman, keyin
foydalanuvchi o'qib tuzatadi. Sotuv matni nozik narsa; mashina
tarjimasi qoralama sifatida yaxshi, yakuniy nusxa sifatida emas.

## 5. Narx

**Asosiy narx: har bir stadion — 50 000 so'm/oy.**

Paketlar **majburiy emas, foydali**: mijoz qaysi biri arzon bo'lsa,
shuni to'laydi.

| Tarif | Narx/oy | Qachondan foydali | 50 000 dan tejash |
|---|---|---|---|
| Boshlang'ich | har biri 50 000 | 1–9 stadion | — |
| Standart | 500 000 | 10 tadan | 15 tada 250 000 |
| Biznes | 1 000 000 | 20 tadan | 25 tada 250 000 |
| Pro | 2 000 000 | 40 tadan | 50 tada 500 000 |
| Korporativ | kelishuv | 50+ | — |

Chegaralar aynan shu nuqtalarga qo'yilgan, chunki `50 000 × 10 =
500 000`, `50 000 × 20 = 1 000 000`, `50 000 × 40 = 2 000 000`.
Shunda:

- **bo'shliq yo'q** — har qanday stadion soni uchun narx bor;
- **sakrash yo'q** — stadion qo'shilganda to'lov keskin oshmaydi;
- bitta stadionning narxi faqat **pasayadi** (50 000 → 40 000).

Sahifada eng katta raqam — **50 000 so'm/oy**. Paketlar pastda,
"ko'p stadionli tashkilotlar uchun" izohi bilan. Mijozlarning
aksariyati 1–4 maydonli; ular birinchi ko'radigan narsa 200 000
bo'lishi kerak, 2 million emas.

> **Diqqat:** tizim hozir stadion sonini cheklamaydi.
> `organizations` jadvalida faqat `subscription_status` va
> `subscription_ends_at` bor, tarif maydoni yo'q. Ya'ni tarif —
> hisob-kitob masalasi, kod darajasida majburlanmaydi. Majburlash
> kerak bo'lsa, bu alohida ish.

## 6. Sahifa bloklari

Tartib ataylab: **avval og'riq, keyin yechim, keyin narx.** Narx
yuqorida tursa, mahsulot nima ekanini bilmagan odam raqamni ko'rib
chiqib ketadi.

| # | Blok | Mazmun | Manba |
|---|---|---|---|
| 1 | Sarlavha | "Maydon, bron, kassa va hisobot — bitta panelda" + demo tugmasi + kalendar surati | Taqdimot 1-sahifa |
| 2 | Muammo | WhatsApp'da ikki marta bron · tarif qo'lda · naqd yo'qoladi · tushum yoddan | Taqdimot 2-sahifa |
| 3 | Imkoniyatlar | 6 kartochka, haqiqiy ekran suratlari bilan | Taqdimot 2, `ekranlar/` |
| 4 | Komissiya yo'q | §3 dagi farq | Yangi matn |
| 5 | Kimlar uchun | 4 rol | Taqdimot 16-sahifa |
| 6 | Narx | §5 | Yangi |
| 7 | Ishonch | Ma'lumot ajratilgan · vaqt to'qnashmaydi · pul aniq · sessiya xavfsiz | Taqdimot 22-sahifa |
| 8 | Qanday boshlanadi | 3 qadam | Taqdimot 22-sahifa |
| 9 | Demo formasi | §7 | Yangi |
| 10 | Pastki qism | Aloqa, MCHJ, manzil | Yangi |

3-blokdagi olti kartochka: kalendar, narx qoidalari, kassa smenasi,
hisobotlar, rollar, audit jurnali.

**Manbalar:** `sotuv-materiallari/StreetSport-sotuv-taklifi.pdf`
(22 sahifa) va `sotuv-materiallari/ekranlar/` (36 ta surat).
Mazmun noldan yozilmaydi — qayta joylashtiriladi.

**Aloqa ma'lumotlari:** +998 93 954 21 11 · @streetsportadmin ·
Toshkent shahri, Uchtepa tumani, Nayman MFY · StreetSport MCHJ.

## 7. Demo formasi

Maydonlar: ism, telefon, stadionlar soni (ixtiyoriy), shahar
(ixtiyoriy), izoh (ixtiyoriy).

### Honeypot

Formada ko'rinmas maydon (`website`). Odam ko'rmaydi, bot to'ldiradi.

Ikkita nozik tafsilot:

**Maydon DTO'da e'lon qilinishi SHART.** Ilovada
`forbidNonWhitelisted: true` yoqilgan — noma'lum maydon 400
qaytaradi. E'lon qilinmasa, bot 400 olib maydon ortiqcha ekanini
bilib oladi va keyingi urinishda uni tashlab yuboradi.

**Bot 201 oladi, xato emas.** To'ldirilgan bo'lsa yozuv
saqlanmaydi, lekin javob muvaffaqiyatli. Xato qaytarsak, bot
sozlamasini topguncha urinishda davom etadi.

### Takror murojaat

Bir xil raqamdan **24 soat ichida** ikkinchi murojaat kelsa, yangi
qator ochilmaydi va javob baribir muvaffaqiyatli. Bu tasodifiy ikki
marta bosishni ham, arzon spamni ham to'sadi.

## 8. Backend o'zgarishlari

### Jadval

```prisma
enum DemoRequestStatus {
  NEW
  CONTACTED
  CONVERTED
  REJECTED
}

model DemoRequest {
  id         String   @id @default(uuid()) @db.Uuid
  fullName   String   @map("full_name")
  phone      String
  venueCount Int?     @map("venue_count")
  city       String?
  comment    String?
  status     DemoRequestStatus @default(NEW)
  /// Platforma xodimining ichki izohi — mijozga ko'rinmaydi.
  note       String?
  handledBy  String?   @map("handled_by") @db.Uuid
  handledAt  DateTime? @map("handled_at") @db.Timestamptz(6)
  ip         String?
  createdAt  DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)

  @@index([status, createdAt])
  @@map("demo_requests")
}
```

**`org_id` YO'Q va bu ataylab.** Murojaat tashkilot yaratilishidan
OLDIN keladi — u qaysi tashkilotga tegishli ekani yo'q.

Oqibati: `SCOPED_PRISMA` kengaytmasi faqat `orgId` bor jadvallarni
avtomatik filtrlaydi, bu jadval filtrlanmaydi. Ya'ni **chegara faqat
ruxsat orqali** ushlanadi. `FilesService` da xuddi shunday holat bor
— o'sha naqsh takrorlanadi va izohda sababi yoziladi.

Telefon `normalizePhone` bilan tekshiriladi va `+998XXXXXXXXX`
ko'rinishida saqlanadi — mavjud qoida bilan bir xil.

### Endpoint'lar

```
POST  /api/v1/public/demo-requests        @Public(), throttle 5/daqiqa
GET   /api/v1/platform/demo-requests      platform.org.manage
PATCH /api/v1/platform/demo-requests/:id  platform.org.manage
```

Chastota cheklovi `auth.controller.ts` dagi `LOGIN_THROTTLE` naqshi
bilan: `@Throttle` dekoratori sinf e'lon qilinganda baholanadi, ya'ni
qiymat `process.env` dan o'qiladi va `env.schema.ts` da
hujjatlashtiriladi.

Ochiq endpoint umumiy 100 ta chegarada qolsa, bitta skript butun
ilovaning limitini yeb qo'yardi — shuning uchun alohida, qattiqroq
chegara.

### Audit

**Yozilmaydi — ataylab.** Ochiq murojaatda amal bajaruvchi yo'q;
holatni o'zgartirish pulga ham, ruxsatga ham tegmaydi. Yozuvning
o'zi allaqachon iz. Keyinchalik kerak bo'lsa qo'shiladi.

## 9. Adminka o'zgarishi

Platforma bo'limiga **"Murojaatlar"** sahifasi: ro'yxat, holat
bo'yicha filtr, holat va izohni o'zgartirish.

Usiz yozuvlar bazada ko'rilmay yotardi va butun formaning ma'nosi
qolmasdi.

## 10. Ish tartibi

Uchta omborga tegadi:

| # | Ombor | Ish |
|---|---|---|
| 1 | `street-sport-back-api` | Jadval, migratsiya, uchta endpoint, testlar |
| 2 | `street-sport-landing-ui` | Butun sayt |
| 3 | `street-sport-admin-ui` | "Murojaatlar" sahifasi |
| 4 | — | Domenga ko'chirish |

**Backend birinchi.** Landing formasi yozadigan joy bo'lmasa, uni
sinab ko'rib bo'lmaydi.

Localda ishlanadi: landing `localhost:3000`, backend `localhost:3001`,
adminka `localhost:5173`.

## 11. Bu bosqichda QILINMAYDI

- **Ochiq bron sayti** — mijoz o'zi maydon tanlab bron qiladigan
  qism. Keyingi bosqich; freymvork aynan shu uchun Next.js.
- **Ochiq demo akkaunt** — demo faqat forma orqali, qo'ng'iroq bilan.
- **To'lov tizimi** — tarif tanlash va onlayn to'lov yo'q. Hisob-kitob
  qo'lda.
- **Tarifni kodda majburlash** — stadion soni cheklanmaydi (§5).
- **Blog / SEO maqolalar** — keyinchalik.
- **Uchinchi til** — faqat o'zbek va rus.

## 12. Domenga ko'chirish (oxirida)

```
streetsport.uz       → landing
app.streetsport.uz   → adminka
api.streetsport.uz   → API
```

Hozir adminka va API `noventer.uz` da. Ikkalasi **birga** ko'chishi
shart: refresh token cookie'si `sameSite: lax` bilan qo'yiladi, ya'ni
ular bir xil asosiy domenda qolishi kerak. Aks holda sessiya uzayishi
ishlamaydi va foydalanuvchi har 15 daqiqada tizimdan chiqib ketadi.

Ko'chirishda o'zgaradigan narsalar: DNS, sertifikat, `CORS_ORIGINS`,
`VITE_API_URL`, landing'ning API manzili.
