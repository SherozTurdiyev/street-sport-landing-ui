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
  imkoniyatlar: {
    sarlavha: 'Mahsulot qamrovi',
    izoh: "Suratlar mahsulot interfeysidan. Ma'lumotlar namunaviy.",
    kartochkalar: [
      {
        sarlavha: 'Bron va kalendar',
        matn:
          "Kunlik panjara, ko'chirish, bekor qilish, o'yin natijasi, " +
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
        suratAlt: 'Stadion narx qoidalari',
      },
      {
        sarlavha: 'Kassa va smena',
        matn: "Naqd / karta / o'tkazma, qaytarish, ochiq smena, kassa farqi.",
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
        matn: "Xodim qo'shish, rol, stadionga biriktirish, hisobni bloklash.",
        surat: '21-xodimlar.png',
        suratAlt: 'Xodimlar va rollari',
      },
      {
        sarlavha: 'Audit jurnali',
        matn: "Har bir o'zgarish yozuvda: kim, qachon, nimani o'zgartirdi.",
        surat: '20-audit-k.png',
        suratAlt: 'Audit jurnali yozuvlari',
      },
    ],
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
  rollar: {
    sarlavha: 'Kim nima qila oladi',
    izoh:
      "Qaror lavozim nomiga emas, ruxsatga qarab. Ekranda ko'rinadigan " +
      "tugma ishlaydi; ruxsat yo'q bo'lsa tugma umuman chiqmaydi.",
    rollar: [
      {
        nom: 'Direktor — tashkilot egasi',
        qamrov: 'Barcha stadionlar, barcha pul, barcha xodim.',
        bandlar: [
          'Tashkilot sozlamasi, obuna holati, kassa farqi chegarasi.',
          "Menejer va administrator qo'shadi, rolini o'zgartiradi, bloklaydi.",
          'Stadion ochadi, arxivlaydi, ish vaqti va narx qoidasini belgilaydi.',
          "Chegirma, o'tmishdagi bron, to'lov qaytarish.",
          'Tushum, bandlik, qarzdor, xodim hisoboti. Audit jurnali. CSV.',
        ],
      },
      {
        nom: 'Menejer — operatsiya rahbari',
        qamrov: "Kunlik ish va stadionlar. Moliyaviy yig'ma va audit yo'q.",
        bandlar: [
          "Administrator qo'shadi va stadionga biriktiradi.",
          'Stadion ochadi, arxivlaydi, ish vaqti, narx, chegirma.',
          "Bron, seriya, to'lov, qaytarish, qora ro'yxat — to'liq.",
          'Bandlik, qarzdorlar, bekor qilish hisoboti. Eksport.',
        ],
        qilaOlmaydi:
          'Tashkilot sozlamasi, tushum va xodim hisoboti, audit, boshqa ' +
          'menejer yoki direktor.',
      },
      {
        nom: 'Administrator — maydon operatori',
        qamrov:
          "Faqat o'ziga biriktirilgan stadionlar. Boshqa maydon umuman " +
          "ko'rinmaydi.",
        bandlar: [
          "Bron yaratadi, ko'chiradi, bekor qiladi; to'lov qabul qiladi.",
          "Mijoz kartochkasi, o'z smenasi, qarzdorlar ro'yxati.",
          "Stadion profili, foto, vaqtincha yopish. Narxni ko'radi.",
        ],
        qilaOlmaydi:
          "Narx o'zgartirish, chegirma, to'lov qaytarish, o'tmishdagi " +
          'bron, xodimlar, audit, tushum, boshqa odamning smenasi.',
      },
      {
        nom: 'Platforma xodimi — StreetSport jamoasi',
        qamrov:
          'Mijozning bronlari, kassasi va tushumiga kira olmaydi. Bu ataylab.',
        bandlar: [
          'Yangi tashkilot ochadi, birinchi direktor va vaqtinchalik parol beradi.',
          'Obuna muddati, bloklash va blokdan chiqarish.',
          "Barcha tashkilot va stadionlar katalogini ko'radi (faqat o'qish).",
        ],
      },
    ],
    qilaOlmaydiYorligi: 'Qila olmaydi:',
  },
};
