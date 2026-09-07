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
    demoTugma: "Demo ko'rish",
    kirish: 'Kirish',
    boshqaTilNomi: 'Русский',
  },
  sarlavha: {
    yorliq: 'Stadion boshqaruv tizimi',
    sarlavha: 'Maydon, bron, kassa va hisobot — bitta panelda',
    tavsif:
      '5x5 va boshqa sport maydonlari uchun ish quroli. Excel, WhatsApp ' +
      "va qog'oz daftar o'rniga: kalendar, to'lov, smena, xodimlar va " +
      'tushum hisoboti.',
    tugma: "Demo ko'rish",
    belgi: "O'zbekiston · Toshkent vaqti · so'm",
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
          "Platforma, direktor, menejer, administrator — har biri o'z " +
          'ishini qiladi.',
      },
      {
        yorliq: 'Natija',
        qiymat: "Ikki marta bron yo'q",
        izoh: "Vaqt to'qnashuvi bazada to'siladi. Pul va izlar yo'qolmaydi.",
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
        "Tungi tarif, dam olish kuni, chegirma — hisoblash qo'lda.",
        "Naqd kassa smenada yo'qoladi: kim oldi, qancha qoldi — noma'lum.",
        "Direktor tushumni kechqurun so'raydi, administrator esa yoddan aytadi.",
      ],
    },
    yechim: {
      sarlavha: 'StreetSport nima beradi',
      bandlar: [
        "Kunlik kalendar: bo'sh va band soatlar ko'rinadi, bron bir bosishda.",
        "Narx qoidalari: bazaviy, tungi, dam olish — tizim o'zi hisoblaydi.",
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
      "Biz sizning mijozingizni o'zimizga olmaymiz va bronlardan foiz " +
      'ushlamaymiz. Biz sizning ichki ishingizni yuritamiz.',
  },
};
