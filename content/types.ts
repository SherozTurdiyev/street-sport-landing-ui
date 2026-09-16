export type KichikKartochka = {
  /** Ustidagi kichik yozuv: "Kim uchun". */
  yorliq: string;
  /** Yirik javob: "Stadion egalari". */
  qiymat: string;
  izoh: string;
};

export type ImkoniyatKartochkasi = {
  sarlavha: string;
  matn: string;
  /** `public/ekranlar/` ichidagi fayl nomi. */
  surat: string;
  suratAlt: string;
};

export type IshonchKartochkasi = { sarlavha: string; matn: string };

export type FormaMaydoni = {
  yorliq: string;
  ozgaYozuv: string;
  xato?: string;
};

export type Rol = {
  nom: string;
  /** Rol nimani ko'radi: "Barcha stadionlar, barcha pul". */
  qamrov: string;
  bandlar: string[];
  /**
   * Chegara. Platforma xodimida bu maydon yo'q — u mijoz ishiga
   * umuman kirmaydi va buni `qamrov` aytadi.
   */
  qilaOlmaydi?: string;
};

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
    /** Doimiy "So'rovnoma" bandi. */
    sorovnoma: string;
    kirish: string;
    boshqaTilNomi: string;
  };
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
  komissiya: {
    sarlavha: string;
    matn: string;
    formula: string;
  };
  rollar: {
    sarlavha: string;
    izoh: string;
    /** Aynan to'rtta — tizimdagi rollar soni. */
    rollar: [Rol, Rol, Rol, Rol];
    qilaOlmaydiYorligi: string;
  };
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
    /**
     * Tarif kaliti → ko'rinadigan nom. Kalitlar `lib/narx.ts` dagi
     * `TarifKaliti` bilan bir xil bo'lishi shart: yangi tarif
     * qo'shilsa, TypeScript shu yerda yiqiladi.
     */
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
  forma: {
    sarlavha: string;
    izoh: string;
    /** `Required` — majburiy maydonda xato matni ham bo'lishi SHART. */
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
};
