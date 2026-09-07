export type KichikKartochka = {
  /** Ustidagi kichik yozuv: "Kim uchun". */
  yorliq: string;
  /** Yirik javob: "Stadion egalari". */
  qiymat: string;
  izoh: string;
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
  komissiya: {
    sarlavha: string;
    matn: string;
    formula: string;
  };
};
