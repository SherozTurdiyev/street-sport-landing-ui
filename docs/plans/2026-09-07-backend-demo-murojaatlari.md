# Backend: demo murojaatlari — implementatsiya rejasi

> **Agentlar uchun:** MAJBURIY QUYI KO'NIKMA: bu rejani vazifama-vazifa
> bajarish uchun `superpowers:subagent-driven-development` (tavsiya
> etiladi) yoki `superpowers:executing-plans` dan foydalaning.
> Qadamlar `- [ ]` belgisi bilan kuzatiladi.

**Maqsad:** Landing formasidan kelgan demo murojaatlarini qabul qilish,
saqlash va platforma xodimiga ko'rsatish.

**Arxitektura:** Yangi `demo_requests` jadvali va uchta endpoint. Bittasi
ochiq (autentifikatsiyasiz, landing uchun), ikkitasi platforma xodimi
uchun. Jadvalda `org_id` yo'q — murojaat tashkilot yaratilishidan oldin
keladi — shuning uchun `SCOPED_PRISMA` emas, filtrsiz `PrismaService`
ishlatiladi va chegara faqat ruxsat orqali ushlanadi.

**Stek:** NestJS 10, Prisma 6, PostgreSQL 15, Jest + Testcontainers.

**Spec:** [`../specs/2026-09-07-landing-design.md`](../specs/2026-09-07-landing-design.md) — §7, §8.

**Ombor:** `street-sport-back-api` (bu reja fayli landing omborida turadi,
chunki u landing loyihasining bir qismi).

## Global cheklovlar

Bu qoidalar HAR BIR vazifaga tegishli:

- **TZ 4.4** — rolni to'g'ridan-to'g'ri solishtirish TAQIQLANGAN. ESLint
  `no-restricted-syntax` uni to'sadi. Qaror faqat ruxsat orqali:
  `@RequirePermission('platform.org.manage')`.
- **TZ 8.4** — jurnalga parol, token va to'liq telefon raqami yozilmaydi.
- **G9** — audit yozuvida hech qachon parol yoki token maydonlari bo'lmaydi.
- **Kod va izohlar o'zbek tilida**, mavjud fayllar uslubida.
- Izoh **nima uchun** shunday qilinganini yozadi, **nima qilinganini** emas.
- Har vazifa oxirida: `npm run lint && npm run build && npx jest`.
- Kommit xabari oxirida:
  `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`

## Fayl tuzilishi

| Fayl | Mas'uliyati |
|---|---|
| `prisma/schema.prisma` | `DemoRequest` modeli va `DemoRequestStatus` enum'i |
| `prisma/migrations/*/migration.sql` | Migratsiya (Prisma yaratadi) |
| `src/demo-requests/demo-requests.module.ts` | Modul |
| `src/demo-requests/demo-requests.service.ts` | Butun mantiq: honeypot, takror, ro'yxat, holat |
| `src/demo-requests/public-demo-requests.controller.ts` | Ochiq endpoint (`/public/demo-requests`) |
| `src/demo-requests/platform-demo-requests.controller.ts` | Platforma endpoint'lari (`/platform/demo-requests`) |
| `src/demo-requests/dto/create-demo-request.dto.ts` | Kirish maydonlari + honeypot |
| `src/demo-requests/dto/list-demo-requests.dto.ts` | Sahifalash + holat filtri |
| `src/demo-requests/dto/update-demo-request.dto.ts` | Holat va izoh |
| `src/config/env.schema.ts` | `DEMO_REQUEST_RATE_LIMIT` |
| `src/common/errors/error-codes.ts` | `DEMO_REQUEST_NOT_FOUND` |
| `src/app.module.ts` | Modulni ulash |
| `test/e2e/demo-requests-public.e2e-spec.ts` | Ochiq endpoint testlari |
| `test/e2e/demo-requests-platform.e2e-spec.ts` | Platforma endpoint testlari |

Ikkita kontroller ataylab: ochiq va yopiq endpoint'lar bitta faylda
turса, `@Public()` ni bexosdan noto'g'ri joyga qo'yish oson bo'lardi.
Ajratilgan holda faylning o'zi kim uchun ekanini aytib turadi.

---

## Vazifa 1: Jadval va ochiq endpoint

**Fayllar:**
- Yaratish: `src/demo-requests/demo-requests.module.ts`
- Yaratish: `src/demo-requests/demo-requests.service.ts`
- Yaratish: `src/demo-requests/public-demo-requests.controller.ts`
- Yaratish: `src/demo-requests/dto/create-demo-request.dto.ts`
- O'zgartirish: `prisma/schema.prisma`
- O'zgartirish: `src/app.module.ts`
- Test: `test/e2e/demo-requests-public.e2e-spec.ts`

**Interfeyslar:**
- Ishlatadi: `PrismaService` (`src/prisma/prisma.service.ts`),
  `normalizePhone(input: string): string` (`src/auth/phone.util.ts`),
  `Public()` (`src/auth/public.decorator.ts`).
- Beradi: `DemoRequestsService.create(dto: CreateDemoRequestDto, ip: string | null): Promise<void>`
  va `POST /api/v1/public/demo-requests` → `201 { ok: true }`.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`test/e2e/demo-requests-public.e2e-spec.ts`:

```ts
import request from 'supertest';
import { createTestApp, TestApp } from '../helpers/app';
import { resetDatabase } from '../helpers/postgres';

/**
 * Landing formasi shu endpointga yozadi. U ATAYLAB ochiq: murojaat
 * qilayotgan odamda hali hisob yo'q va bo'lishi ham mumkin emas.
 */
describe('POST /api/v1/public/demo-requests', () => {
  let ctx: TestApp;
  const http = () => ctx.app.getHttpServer();

  const YUBORISH = {
    fullName: 'Alisher Karimov',
    phone: '93 954 21 11',
    venueCount: 2,
    city: 'Toshkent',
    comment: 'Ikki maydonim bor, ko`rmoqchiman.',
  };

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(async () => {
    await ctx.close();
  });
  beforeEach(async () => {
    await resetDatabase(ctx.prisma);
  });

  it('murojaatni saqlaydi va tokensiz ishlaydi', async () => {
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send(YUBORISH)
      .expect(201)
      .expect({ ok: true });

    const rows = await ctx.prisma.demoRequest.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      fullName: 'Alisher Karimov',
      // Raqam mavjud qoida bilan bir xil ko'rinishga keltiriladi —
      // aks holda adminkadagi qidiruv uni topa olmasdi.
      phone: '+998939542111',
      venueCount: 2,
      city: 'Toshkent',
      status: 'NEW',
    });
  });

  it('ixtiyoriy maydonlarsiz ham qabul qiladi', async () => {
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send({ fullName: 'Bobur Aliyev', phone: '+998901112233' })
      .expect(201);

    const row = await ctx.prisma.demoRequest.findFirstOrThrow();
    expect(row.venueCount).toBeNull();
    expect(row.city).toBeNull();
  });

  it('noto`g`ri telefon raqamini rad etadi', async () => {
    const res = await request(http())
      .post('/api/v1/public/demo-requests')
      .send({ ...YUBORISH, phone: '123' })
      .expect(400);
    expect(res.body.code).toBe('PHONE_INVALID');
    expect(await ctx.prisma.demoRequest.count()).toBe(0);
  });

  it('juda qisqa ismni rad etadi', async () => {
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send({ ...YUBORISH, fullName: 'A' })
      .expect(400);
    expect(await ctx.prisma.demoRequest.count()).toBe(0);
  });

  it('noma`lum maydonni rad etadi', async () => {
    // `forbidNonWhitelisted: true` — bu ilova bo'ylab amal qiladigan
    // qoida va u shu yerda ham buzilmasligi kerak.
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send({ ...YUBORISH, isAdmin: true })
      .expect(400);
  });
});
```

- [x] **Qadam 2: Test yiqilishini tekshirish**

Ishga tushiring:
`npx jest --config ./test/jest-e2e.json demo-requests-public`

Kutilgan natija: FAIL — `ctx.prisma.demoRequest` mavjud emas va
endpoint 404 qaytaradi.

- [x] **Qadam 3: Prisma modelini qo'shish**

`prisma/schema.prisma` oxiriga:

```prisma
enum DemoRequestStatus {
  NEW
  CONTACTED
  CONVERTED
  REJECTED
}

/// Landing formasidan kelgan demo murojaati.
///
/// `org_id` YO'Q va bu ataylab: murojaat tashkilot yaratilishidan
/// OLDIN keladi, ya'ni u qaysi tashkilotga tegishli ekani yo'q.
/// Oqibati — SCOPED_PRISMA kengaytmasi bu jadvalni filtrlamaydi va
/// chegara faqat ruxsat orqali ushlanadi (`platform.org.manage`).
model DemoRequest {
  id         String            @id @default(uuid()) @db.Uuid
  fullName   String            @map("full_name")
  phone      String
  venueCount Int?              @map("venue_count")
  city       String?
  comment    String?
  status     DemoRequestStatus @default(NEW)
  /// Platforma xodimining ichki izohi — mijozga ko'rsatilmaydi.
  note       String?
  handledBy  String?           @map("handled_by") @db.Uuid
  handledAt  DateTime?         @map("handled_at") @db.Timestamptz(6)
  ip         String?
  createdAt  DateTime          @default(now()) @map("created_at") @db.Timestamptz(6)

  // Ro'yxat holat bo'yicha filtrlanadi va sana bo'yicha tartiblanadi.
  @@index([status, createdAt])
  // Takror murojaatni 24 soat ichida topish uchun (2-vazifa).
  @@index([phone, createdAt])
  @@map("demo_requests")
}
```

Migratsiyani yarating:

```bash
npx prisma migrate dev --name demo_requests
```

- [x] **Qadam 4: DTO yozish**

`src/demo-requests/dto/create-demo-request.dto.ts`:

```ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateDemoRequestDto {
  @ApiProperty({ example: 'Alisher Karimov' })
  @IsString()
  @MinLength(3, { message: "Ism kamida 3 belgidan iborat bo'lishi kerak." })
  @MaxLength(120)
  fullName!: string;

  @ApiProperty({ example: '+998901234567' })
  @IsString()
  phone!: string;

  @ApiPropertyOptional({ example: 2, type: 'integer' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  venueCount?: number;

  @ApiPropertyOptional({ example: 'Toshkent' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}
```

- [x] **Qadam 5: Servis yozish**

`src/demo-requests/demo-requests.service.ts`:

```ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { normalizePhone } from '../auth/phone.util';
import { CreateDemoRequestDto } from './dto/create-demo-request.dto';

/**
 * Filtrsiz `PrismaService` ATAYLAB: `demo_requests` da `org_id` yo'q,
 * ya'ni SCOPED_PRISMA kengaytmasi uni baribir filtrlamaydi. Chegara
 * ruxsat darajasida ushlanadi. `FilesService` da ham xuddi shunday
 * holat bor va sabab bir xil.
 */
@Injectable()
export class DemoRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDemoRequestDto, ip: string | null): Promise<void> {
    // Mavjud qoida bilan bir xil ko'rinish: adminkadagi qidiruv va
    // mijoz raqami bilan solishtirish shunga tayanadi.
    const phone = normalizePhone(dto.phone);

    await this.prisma.demoRequest.create({
      data: {
        fullName: dto.fullName.trim(),
        phone,
        venueCount: dto.venueCount ?? null,
        city: dto.city?.trim() || null,
        comment: dto.comment?.trim() || null,
        ip,
      },
    });
  }
}
```

- [x] **Qadam 6: Kontroller yozish**

`src/demo-requests/public-demo-requests.controller.ts`:

```ts
import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { Public } from '../auth/public.decorator';
import { CreateDemoRequestDto } from './dto/create-demo-request.dto';
import { DemoRequestsService } from './demo-requests.service';

/**
 * Ochiq kontroller ALOHIDA faylda: platforma endpoint'lari bilan bitta
 * faylda tursa, `@Public()` ni bexosdan noto'g'ri metodga qo'yish oson
 * bo'lardi va murojaatlar ro'yxati hammaga ochilib qolardi.
 */
@ApiTags('public')
@Controller('public')
export class PublicDemoRequestsController {
  constructor(private readonly service: DemoRequestsService) {}

  @Public()
  @Post('demo-requests')
  @HttpCode(201)
  @ApiOperation({ summary: 'Landing formasidan demo murojaati' })
  async create(
    @Body() dto: CreateDemoRequestDto,
    @Req() req: Request,
  ): Promise<{ ok: true }> {
    await this.service.create(dto, req.ip ?? null);
    // Javob tanasi DOIM bir xil. Yaratilgan yozuvni qaytarsak,
    // 2-vazifadagi honeypot va takror himoyasi oshkor bo'lardi.
    return { ok: true };
  }
}
```

`src/demo-requests/demo-requests.module.ts`:

```ts
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DemoRequestsService } from './demo-requests.service';
import { PublicDemoRequestsController } from './public-demo-requests.controller';

@Module({
  imports: [AuthModule],
  providers: [DemoRequestsService],
  controllers: [PublicDemoRequestsController],
})
export class DemoRequestsModule {}
```

`src/app.module.ts` — `imports` ro'yxatiga `DemoRequestsModule` qo'shing
(`FilesModule` yonidan) va faylning yuqorisiga import yozing:

```ts
import { DemoRequestsModule } from './demo-requests/demo-requests.module';
```

- [x] **Qadam 7: Test o'tishini tekshirish**

Ishga tushiring:
`npx jest --config ./test/jest-e2e.json demo-requests-public`

Kutilgan natija: 5 ta test ham PASS.

- [x] **Qadam 8: To'liq tekshiruv**

```bash
npm run lint && npm run build && npx jest
```

- [x] **Qadam 9: Kommit**

```bash
git add prisma/schema.prisma prisma/migrations src/demo-requests src/app.module.ts test/e2e/demo-requests-public.e2e-spec.ts
git commit -m "$(cat <<'EOF'
feat: landing demo murojaatlari uchun ochiq endpoint

demo_requests jadvalida org_id YO'Q va bu ataylab: murojaat tashkilot
yaratilishidan oldin keladi. Oqibati — SCOPED_PRISMA uni filtrlamaydi,
shuning uchun servis filtrsiz PrismaService ishlatadi va chegara
ruxsat darajasida ushlanadi.

Javob tanasi doim {ok: true}: yaratilgan yozuv qaytarilsa, keyingi
bosqichdagi spam himoyasi oshkor bo'lardi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 2: Spamga qarshi himoya

**Fayllar:**
- O'zgartirish: `src/demo-requests/dto/create-demo-request.dto.ts`
- O'zgartirish: `src/demo-requests/demo-requests.service.ts`
- O'zgartirish: `src/demo-requests/public-demo-requests.controller.ts`
- O'zgartirish: `src/config/env.schema.ts`
- O'zgartirish: `.env.example`, `.env.production.example`
- Test: `test/e2e/demo-requests-public.e2e-spec.ts` (qo'shimcha)

**Interfeyslar:**
- Ishlatadi: 1-vazifadagi `DemoRequestsService.create(dto, ip)`.
- Beradi: o'zgarish yo'q — imzo bir xil qoladi, faqat xatti-harakat
  qo'shiladi.

- [x] **Qadam 1: Yiqiladigan testlarni yozish**

`test/e2e/demo-requests-public.e2e-spec.ts` faylidagi `describe` ichiga
qo'shing:

```ts
  it('honeypot to`ldirilgan bo`lsa saqlamaydi, lekin muvaffaqiyat qaytaradi', async () => {
    // Bot uchun javob muvaffaqiyatli ko'rinishi SHART. Xato qaytarsak,
    // u sozlamasini topguncha qayta-qayta urinardi.
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send({ ...YUBORISH, website: 'http://spam.example' })
      .expect(201)
      .expect({ ok: true });

    expect(await ctx.prisma.demoRequest.count()).toBe(0);
  });

  it('honeypot bo`sh satr bo`lsa oddiy murojaat kabi saqlaydi', async () => {
    // Brauzer bo'sh maydonni ham yuboradi — bu bot emas.
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send({ ...YUBORISH, website: '' })
      .expect(201);

    expect(await ctx.prisma.demoRequest.count()).toBe(1);
  });

  it('24 soat ichidagi takror murojaatni ikkinchi marta yozmaydi', async () => {
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send(YUBORISH)
      .expect(201);
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send({ ...YUBORISH, comment: 'Yana bir marta bosdim' })
      .expect(201)
      .expect({ ok: true });

    expect(await ctx.prisma.demoRequest.count()).toBe(1);
  });

  it('24 soatdan eski murojaatdan keyin yangisini qabul qiladi', async () => {
    await ctx.prisma.demoRequest.create({
      data: {
        fullName: 'Alisher Karimov',
        phone: '+998939542111',
        createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
      },
    });

    await request(http())
      .post('/api/v1/public/demo-requests')
      .send(YUBORISH)
      .expect(201);

    expect(await ctx.prisma.demoRequest.count()).toBe(2);
  });

  it('boshqa raqamdan kelgan murojaat to`silmaydi', async () => {
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send(YUBORISH)
      .expect(201);
    await request(http())
      .post('/api/v1/public/demo-requests')
      .send({ ...YUBORISH, phone: '+998901112233' })
      .expect(201);

    expect(await ctx.prisma.demoRequest.count()).toBe(2);
  });
```

- [x] **Qadam 2: Test yiqilishini tekshirish**

Ishga tushiring:
`npx jest --config ./test/jest-e2e.json demo-requests-public`

Kutilgan natija: `honeypot to'ldirilgan...` testi 400 bilan yiqiladi
(`website` noma'lum maydon), takror testlari esa 2 ta yozuv topib
yiqiladi.

- [x] **Qadam 3: Honeypot maydonini DTO ga qo'shish**

`src/demo-requests/dto/create-demo-request.dto.ts` ichiga, oxirgi maydon
sifatida:

```ts
  /**
   * Honeypot. Formada ko'rinmas maydon: odam uni ko'rmaydi, bot
   * to'ldiradi.
   *
   * Bu yerda E'LON QILINISHI SHART. Ilovada `forbidNonWhitelisted: true`
   * yoqilgan va e'lon qilinmagan maydon 400 qaytaradi — bot esa 400 dan
   * maydon ortiqcha ekanini bilib olib, keyingi urinishda uni tashlab
   * yuborardi.
   */
  @ApiPropertyOptional({ description: "Ishlatilmaydi — bo'sh qoldiring" })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
```

- [x] **Qadam 4: Servisga honeypot va takror tekshiruvini qo'shish**

`src/demo-requests/demo-requests.service.ts` dagi `create` ni
almashtiring:

```ts
/** Bir xil raqamdan takror murojaat shu muddat ichida e'tiborga olinmaydi. */
const TAKROR_ORALIGI_MS = 24 * 60 * 60 * 1000;

  async create(dto: CreateDemoRequestDto, ip: string | null): Promise<void> {
    // Honeypot to'ldirilgan — bu bot. Yozuv saqlanmaydi, lekin
    // kontroller baribir muvaffaqiyat qaytaradi.
    if (dto.website !== undefined && dto.website.trim() !== '') return;

    const phone = normalizePhone(dto.phone);

    // Tasodifiy ikki marta bosish ham, arzon spam ham shu yerda
    // to'siladi. Foydalanuvchi uchun farqi yo'q — javob bir xil.
    const yaqinda = await this.prisma.demoRequest.findFirst({
      where: {
        phone,
        createdAt: { gte: new Date(Date.now() - TAKROR_ORALIGI_MS) },
      },
      select: { id: true },
    });
    if (yaqinda) return;

    await this.prisma.demoRequest.create({
      data: {
        fullName: dto.fullName.trim(),
        phone,
        venueCount: dto.venueCount ?? null,
        city: dto.city?.trim() || null,
        comment: dto.comment?.trim() || null,
        ip,
      },
    });
  }
```

- [x] **Qadam 5: Chastota cheklovini qo'shish**

`src/config/env.schema.ts` da `LOGIN_LOCK_MINUTES` qatoridan keyin:

```ts
  /*
   * Ochiq endpoint umumiy THROTTLE_LIMIT chegarasida qolsa, bitta
   * skript butun ilovaning limitini yeb qo'yardi va haqiqiy
   * foydalanuvchilar 429 olardi.
   */
  DEMO_REQUEST_RATE_LIMIT: z.coerce.number().int().positive().default(5),
```

`src/demo-requests/public-demo-requests.controller.ts` da, import'lardan
keyin:

```ts
import { Throttle } from '@nestjs/throttler';

/*
 * @Throttle dekoratori sinf e'lon qilinganda baholanadi, ConfigService
 * esa hali mavjud emas — shuning uchun qiymat to'g'ridan-to'g'ri
 * process.env dan o'qiladi. `auth.controller.ts` dagi LOGIN_THROTTLE
 * bilan bir xil yondashuv.
 */
const DEMO_THROTTLE = {
  ttl: 60_000,
  limit: Number(process.env.DEMO_REQUEST_RATE_LIMIT ?? 5),
};
```

Va `create` metodiga dekorator qo'shing, `@Public()` dan keyin:

```ts
  @Throttle({ default: DEMO_THROTTLE })
```

`.env.example` va `.env.production.example` fayllariga
`LOGIN_LOCK_MINUTES` qatoridan keyin:

```
# Landing formasidagi ochiq endpoint uchun alohida chegara (daqiqasiga)
DEMO_REQUEST_RATE_LIMIT=5
```

- [x] **Qadam 6: Test o'tishini tekshirish**

Ishga tushiring:
`npx jest --config ./test/jest-e2e.json demo-requests-public`

Kutilgan natija: 10 ta test ham PASS.

- [x] **Qadam 7: To'liq tekshiruv**

```bash
npm run lint && npm run build && npx jest
```

- [x] **Qadam 8: Kommit**

```bash
git add src/demo-requests src/config/env.schema.ts .env.example .env.production.example test/e2e/demo-requests-public.e2e-spec.ts
git commit -m "$(cat <<'EOF'
feat: demo murojaatlarida honeypot va takror himoyasi

Honeypot maydoni DTO da E'LON QILINGAN. forbidNonWhitelisted yoqilgani
uchun e'lon qilinmagan maydon 400 qaytarardi va bot shundan maydon
ortiqcha ekanini bilib olardi.

Bot 201 oladi, xato emas: muvaffaqiyatsiz javob uni sozlamasini
topguncha qayta urinishga undardi.

Bir xil raqamdan 24 soat ichidagi ikkinchi murojaat yangi qator
ochmaydi — bu tasodifiy ikki marta bosishni ham to'sadi.

Ochiq endpointga alohida chastota cheklovi: umumiy chegarada qolsa,
bitta skript butun ilovaning limitini yeb qo'yardi.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 3: Platforma endpoint'lari

**Fayllar:**
- Yaratish: `src/demo-requests/platform-demo-requests.controller.ts`
- Yaratish: `src/demo-requests/dto/list-demo-requests.dto.ts`
- Yaratish: `src/demo-requests/dto/update-demo-request.dto.ts`
- O'zgartirish: `src/demo-requests/demo-requests.service.ts`
- O'zgartirish: `src/demo-requests/demo-requests.module.ts`
- O'zgartirish: `src/common/errors/error-codes.ts`
- Test: `test/e2e/demo-requests-platform.e2e-spec.ts`

**Interfeyslar:**
- Ishlatadi: `paginate`, `skipTake`, `PaginationQueryDto`
  (`src/common/dto/pagination.dto.ts`); `RequirePermission`
  (`src/authz/require-permission.decorator.ts`); `AppError`
  (`src/common/errors/app-error.ts`); `getRequestContext()`
  (`src/prisma/request-context.ts`).
- Beradi:
  `DemoRequestsService.list(dto: ListDemoRequestsDto): Promise<Paginated<DemoRequestView>>`
  va `DemoRequestsService.update(id: string, dto: UpdateDemoRequestDto): Promise<DemoRequestView>`.

- [x] **Qadam 1: Yiqiladigan testni yozish**

`test/e2e/demo-requests-platform.e2e-spec.ts`:

```ts
import request from 'supertest';
import * as bcrypt from 'bcrypt';
import { createTestApp, TestApp } from '../helpers/app';
import { seedTwoOrganizations, SEED_PASSWORD } from '../helpers/seed-orgs';
import { resetDatabase } from '../helpers/postgres';

/**
 * Murojaatlar ro'yxati faqat platforma xodimiga ochiq. Tashkilot
 * rollari (direktor ham) ko'ra olmaydi: bu StreetSport ning o'z sotuv
 * ma'lumoti, mijozning ish ma'lumoti emas.
 */
describe('Platforma — demo murojaatlari', () => {
  let ctx: TestApp;

  const http = () => ctx.app.getHttpServer();
  const PLATFORM_PHONE = '+998900000001';
  const PLATFORM_PASSWORD = 'Platforma1';
  // `SeedResult` da direktorning telefoni yo'q, faqat `directorId`.
  // Mavjud testlar ham raqamni shu ko'rinishda yozadi.
  const DIREKTOR_PHONE = '+998901110001';

  const token = async (phone: string, password = SEED_PASSWORD) => {
    const res = await request(http())
      .post('/api/v1/auth/login')
      .send({ phone, password })
      .expect(200);
    return res.body.accessToken as string;
  };

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(async () => {
    await ctx.close();
  });
  beforeEach(async () => {
    await resetDatabase(ctx.prisma);
    await seedTwoOrganizations(ctx.prisma);
    // Platforma xodimi — hech qaysi tashkilotda a'zoligi yo'q, shuning
    // uchun login uni SUPER_ADMIN sifatida taniydi.
    await ctx.prisma.user.create({
      data: {
        phone: PLATFORM_PHONE,
        fullName: 'Platforma Xodimi',
        passwordHash: await bcrypt.hash(PLATFORM_PASSWORD, 12),
      },
    });
    await ctx.prisma.demoRequest.createMany({
      data: [
        {
          fullName: 'Alisher Karimov',
          phone: '+998939542111',
          venueCount: 2,
          createdAt: new Date('2026-09-01T10:00:00Z'),
        },
        {
          fullName: 'Bobur Aliyev',
          phone: '+998901112233',
          status: 'CONTACTED',
          createdAt: new Date('2026-09-02T10:00:00Z'),
        },
      ],
    });
  });

  it('platforma xodimi ro`yxatni yangisidan boshlab ko`radi', async () => {
    const t = await token(PLATFORM_PHONE, PLATFORM_PASSWORD);
    const res = await request(http())
      .get('/api/v1/platform/demo-requests')
      .set('Authorization', `Bearer ${t}`)
      .expect(200);

    expect(res.body.total).toBe(2);
    // Eng yangi murojaat birinchi: xodim yangilarini birinchi ko'radi.
    expect(res.body.items[0].fullName).toBe('Bobur Aliyev');
    expect(res.body.items[0].status).toBe('CONTACTED');
  });

  it('holat bo`yicha filtrlaydi', async () => {
    const t = await token(PLATFORM_PHONE, PLATFORM_PASSWORD);
    const res = await request(http())
      .get('/api/v1/platform/demo-requests?status=NEW')
      .set('Authorization', `Bearer ${t}`)
      .expect(200);

    expect(res.body.total).toBe(1);
    expect(res.body.items[0].fullName).toBe('Alisher Karimov');
  });

  it('holat va izohni yozadi, kim yozganini qayd etadi', async () => {
    const t = await token(PLATFORM_PHONE, PLATFORM_PASSWORD);
    const row = await ctx.prisma.demoRequest.findFirstOrThrow({
      where: { status: 'NEW' },
    });

    const res = await request(http())
      .patch(`/api/v1/platform/demo-requests/${row.id}`)
      .set('Authorization', `Bearer ${t}`)
      .send({ status: 'CONVERTED', note: 'Tashkilot ochildi' })
      .expect(200);

    expect(res.body.status).toBe('CONVERTED');
    expect(res.body.note).toBe('Tashkilot ochildi');

    const saqlangan = await ctx.prisma.demoRequest.findUniqueOrThrow({
      where: { id: row.id },
    });
    // Kim va qachon ishlaganini bilmasak, ikki xodim bir mijozga
    // ikki marta qo'ng'iroq qilardi.
    expect(saqlangan.handledBy).not.toBeNull();
    expect(saqlangan.handledAt).not.toBeNull();
  });

  it('mavjud bo`lmagan murojaatga 404 qaytaradi', async () => {
    const t = await token(PLATFORM_PHONE, PLATFORM_PASSWORD);
    const res = await request(http())
      .patch('/api/v1/platform/demo-requests/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${t}`)
      .send({ status: 'REJECTED' })
      .expect(404);
    expect(res.body.code).toBe('DEMO_REQUEST_NOT_FOUND');
  });

  it('direktor ro`yxatni ko`ra olmaydi', async () => {
    // TZ 4.2 ning teskarisi: bu StreetSport ning sotuv ma'lumoti va
    // mijoz tashkilotiga umuman tegishli emas.
    const t = await token(DIREKTOR_PHONE);
    await request(http())
      .get('/api/v1/platform/demo-requests')
      .set('Authorization', `Bearer ${t}`)
      .expect(403);
  });

  it('tokensiz ro`yxat ochilmaydi', async () => {
    await request(http()).get('/api/v1/platform/demo-requests').expect(401);
  });
});
```

- [x] **Qadam 2: Test yiqilishini tekshirish**

Ishga tushiring:
`npx jest --config ./test/jest-e2e.json demo-requests-platform`

Kutilgan natija: FAIL — endpoint'lar mavjud emas, 404 qaytadi.

- [x] **Qadam 3: Xato kodini qo'shish**

`src/common/errors/error-codes.ts` da `ERROR_CODES` ichiga, tashkilot
bo'limidan keyin:

```ts
  DEMO_REQUEST_NOT_FOUND: 'Murojaat topilmadi.',
```

Va shu faylning pastidagi HTTP kodlari jadvaliga:

```ts
  DEMO_REQUEST_NOT_FOUND: 404,
```

- [x] **Qadam 4: DTO larni yozish**

`src/demo-requests/dto/list-demo-requests.dto.ts`:

```ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { DemoRequestStatus } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export class ListDemoRequestsDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: DemoRequestStatus })
  @IsOptional()
  @IsEnum(DemoRequestStatus)
  status?: DemoRequestStatus;
}
```

`src/demo-requests/dto/update-demo-request.dto.ts`:

```ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { DemoRequestStatus } from '@prisma/client';

export class UpdateDemoRequestDto {
  @ApiPropertyOptional({ enum: DemoRequestStatus })
  @IsOptional()
  @IsEnum(DemoRequestStatus)
  status?: DemoRequestStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
```

- [x] **Qadam 5: Servisga ro'yxat va yangilashni qo'shish**

`src/demo-requests/demo-requests.service.ts` ga import qo'shing:

```ts
import { Prisma, type DemoRequest } from '@prisma/client';
import { AppError } from '../common/errors/app-error';
import { getRequestContext } from '../prisma/request-context';
import {
  paginate,
  skipTake,
  type Paginated,
} from '../common/dto/pagination.dto';
import { ListDemoRequestsDto } from './dto/list-demo-requests.dto';
import { UpdateDemoRequestDto } from './dto/update-demo-request.dto';
```

Fayl boshiga, sinfdan oldin:

```ts
export type DemoRequestView = {
  id: string;
  fullName: string;
  phone: string;
  venueCount: number | null;
  city: string | null;
  comment: string | null;
  status: string;
  note: string | null;
  handledBy: string | null;
  handledAt: string | null;
  createdAt: string;
};

function toView(row: DemoRequest): DemoRequestView {
  return {
    id: row.id,
    fullName: row.fullName,
    phone: row.phone,
    venueCount: row.venueCount,
    city: row.city,
    comment: row.comment,
    status: row.status,
    note: row.note,
    handledBy: row.handledBy,
    handledAt: row.handledAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}
```

Sinf ichiga ikkita metod:

```ts
  async list(dto: ListDemoRequestsDto): Promise<Paginated<DemoRequestView>> {
    const where: Prisma.DemoRequestWhereInput = dto.status
      ? { status: dto.status }
      : {};

    const [rows, total] = await Promise.all([
      this.prisma.demoRequest.findMany({
        where,
        // Yangisi birinchi: xodim ishlanmagan murojaatni birinchi ko'radi.
        orderBy: { createdAt: 'desc' },
        ...skipTake(dto),
      }),
      this.prisma.demoRequest.count({ where }),
    ]);

    return paginate(rows.map(toView), total, dto);
  }

  async update(
    id: string,
    dto: UpdateDemoRequestDto,
  ): Promise<DemoRequestView> {
    const mavjud = await this.prisma.demoRequest.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!mavjud) throw new AppError('DEMO_REQUEST_NOT_FOUND');

    const updated = await this.prisma.demoRequest.update({
      where: { id },
      data: {
        ...(dto.status ? { status: dto.status } : {}),
        ...(dto.note !== undefined ? { note: dto.note } : {}),
        // Kim va qachon ishlagani yozilmasa, ikki xodim bir mijozga
        // ikki marta qo'ng'iroq qilardi.
        handledBy: getRequestContext()?.userId ?? null,
        handledAt: new Date(),
      },
    });

    return toView(updated);
  }
```

- [x] **Qadam 6: Platforma kontrollerini yozish**

`src/demo-requests/platform-demo-requests.controller.ts`:

```ts
import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../authz/require-permission.decorator';
import { ListDemoRequestsDto } from './dto/list-demo-requests.dto';
import { UpdateDemoRequestDto } from './dto/update-demo-request.dto';
import {
  DemoRequestsService,
  type DemoRequestView,
} from './demo-requests.service';
import type { Paginated } from '../common/dto/pagination.dto';

/**
 * `platform.org.manage` ATAYLAB qayta ishlatiladi, yangi ruxsat
 * qo'shilmaydi: murojaatlar bilan aynan tashkilot ochadigan xodim
 * ishlaydi va ikkinchi ruxsat faqat matritsani kattalashtirardi.
 */
@ApiTags('platform')
@ApiBearerAuth()
@Controller('platform')
export class PlatformDemoRequestsController {
  constructor(private readonly service: DemoRequestsService) {}

  @Get('demo-requests')
  @RequirePermission('platform.org.manage')
  @ApiOperation({ summary: 'Demo murojaatlari ro`yxati' })
  list(
    @Query() dto: ListDemoRequestsDto,
  ): Promise<Paginated<DemoRequestView>> {
    return this.service.list(dto);
  }

  @Patch('demo-requests/:id')
  @RequirePermission('platform.org.manage')
  @ApiOperation({ summary: 'Murojaat holati va izohi' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateDemoRequestDto,
  ): Promise<DemoRequestView> {
    return this.service.update(id, dto);
  }
}
```

`src/demo-requests/demo-requests.module.ts` dagi `controllers` ro'yxatini
yangilang:

```ts
  controllers: [PublicDemoRequestsController, PlatformDemoRequestsController],
```

va yuqoriga import qo'shing.

- [x] **Qadam 7: Test o'tishini tekshirish**

Ishga tushiring:
`npx jest --config ./test/jest-e2e.json demo-requests-platform`

Kutilgan natija: 6 ta test ham PASS.

- [x] **Qadam 8: To'liq tekshiruv**

```bash
npm run lint && npm run build && npx jest && npm run test:e2e
```

- [x] **Qadam 9: Kommit**

```bash
git add src/demo-requests src/common/errors/error-codes.ts test/e2e/demo-requests-platform.e2e-spec.ts
git commit -m "$(cat <<'EOF'
feat: platforma xodimi uchun demo murojaatlari ro'yxati

Yangi ruxsat qo'shilmadi — platform.org.manage qayta ishlatildi:
murojaatlar bilan aynan tashkilot ochadigan xodim ishlaydi va ikkinchi
ruxsat faqat matritsani kattalashtirardi.

Holat o'zgarganda handledBy va handledAt yoziladi. Usiz ikki xodim bir
mijozga ikki marta qo'ng'iroq qilardi.

Direktor bu ro'yxatni ko'ra olmaydi: bu StreetSport ning sotuv
ma'lumoti, mijoz tashkilotining ish ma'lumoti emas.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Vazifa 4: Hujjat

**Fayllar:**
- O'zgartirish: `docs/API.md`

- [x] **Qadam 1: API hujjatini yangilash**

`docs/API.md` da §14 (`Xizmat holati`) dan KEYIN, §15 (`Xato kodlari`)
dan oldin yangi bo'lim qo'shing.

Raqam o'nlik — bu faylning o'z naqshi (§12.5, §12.7, §12.9 shunday
qo'shilgan). Butun raqam olsak, keyingi hamma bo'limni qayta
raqamlash kerak bo'lardi.

```markdown
## 14.5. Demo murojaatlari

### POST /public/demo-requests

Ochiq endpoint — token talab qilmaydi. Landing formasidan keladi.
Daqiqasiga 5 ta so'rov (`DEMO_REQUEST_RATE_LIMIT`).

```json
{
  "fullName": "Alisher Karimov",
  "phone": "+998939542111",
  "venueCount": 2,
  "city": "Toshkent",
  "comment": "Ikki maydonim bor"
}
```

Javob doim bir xil: `201 { "ok": true }`. Honeypot to'ldirilgan yoki
bir xil raqamdan 24 soat ichida takror kelgan murojaat saqlanmaydi,
lekin javob baribir muvaffaqiyatli bo'ladi.

### GET /platform/demo-requests

`platform.org.manage`. Sahifalash, `status` bo'yicha filtr
(`NEW`, `CONTACTED`, `CONVERTED`, `REJECTED`). Yangisi birinchi.

### PATCH /platform/demo-requests/:id

`platform.org.manage`. `status` va `note`. `handledBy` va `handledAt`
avtomatik yoziladi.
```

- [x] **Qadam 2: Kommit**

```bash
git add docs/API.md
git commit -m "$(cat <<'EOF'
docs: demo murojaatlari endpointlari

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Keyingi rejalar

| Reja | Ombor | Nima |
|---|---|---|
| 2 | `street-sport-landing-ui` | Butun sayt: karkas, ikki til, bloklar, forma |
| 3 | `street-sport-admin-ui` | Platforma bo'limiga "Murojaatlar" sahifasi |
| 4 | — | Domenga ko'chirish |

Bu reja tugagandan keyin 2-reja yoziladi: o'shanda API shartnomasi
haqiqatan mavjud bo'ladi va landing formasini taxminга emas, ishlab
turgan endpointga qarab yozish mumkin.
