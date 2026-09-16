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
    sorovnoma: "So'rovnoma",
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
  narx: {
    sarlavha: 'Narx',
    asosiySon: '50 000',
    asosiyIzoh: "so'm — bitta stadion uchun oyiga",
    paketlarSarlavha: "Ko'p stadionli tashkilotlar uchun paketlar",
    paketlarIzoh:
      "Paket majburiy emas. Qaysi biri arzon bo'lsa, siz shuni " +
      "to'laysiz — stadion qo'shilganda to'lov keskin oshmaydi.",
    ustunlar: {
      tarif: 'Tarif',
      narx: 'Oyiga',
      qachon: 'Qachondan foydali',
      tejash: 'Tejash',
    },
    nomlar: {
      boshlangich: "Boshlang'ich",
      standart: 'Standart',
      biznes: 'Biznes',
      pro: 'Pro',
      korporativ: 'Korporativ',
    },
    harBiri: 'har biri 50 000',
    kelishuv: 'kelishuv asosida',
    stadiondan: 'stadiondan',
    tejashOrni: 'tada',
    eslatma:
      "Hisob-kitob oylik. To'lov usuli va shartnoma demo suhbatida " +
      'kelishiladi.',
  },
  ishonch: {
    sarlavha: 'Ishonch qoidalari',
    kartochkalar: [
      {
        sarlavha: "Ma'lumot ajratilgan",
        matn:
          "Har bir so'rov tashkilot ichida. Boshqa MCHJ ning broni, " +
          "mijozi, kassasi yo'q.",
      },
      {
        sarlavha: "Vaqt to'qnashmaydi",
        matn:
          'Bir xil soatga ikkita bron bazada rad etiladi — hatto ikki ' +
          'kishi bir vaqtda bossa ham.',
      },
      {
        sarlavha: 'Pul aniq',
        matn:
          "Summa satr. Eski bron narxi keyin o'zgarmaydi. Qaytarish " +
          'alohida yozuv.',
      },
      {
        sarlavha: 'Sessiya xavfsiz',
        matn:
          "Kirish telefonga bog'liq. Noto'g'ri paroldan keyin hisob " +
          'vaqtincha yopiladi. Chiqish barcha qurilmadan mumkin.',
      },
    ],
  },
  qadamlar: {
    sarlavha: 'Qanday ishga tushadi',
    shartlar: [
      "Brauzerda ochiladi — alohida dastur o'rnatilmaydi. Telefon orqali " +
        'ham ishlaydi.',
      "Vaqt — Toshkent. Pul — so'm.",
      'Platforma tashkilot ochadi, direktor telefon va vaqtinchalik parol oladi.',
      'Direktor stadion, narx, ish vaqti va xodimlarni kiritadi — shu ' +
        'kundan bron ketadi.',
    ],
    keyingiSarlavha: 'Keyingi qadam',
    qadamlar: [
      '30 daqiqalik demo: direktor va administrator hisobi bilan ' +
        "kalendar, to'lov, smena.",
      'Bitta stadionda 1–2 haftalik sinov: jonli bronlar, kassa yopilishi.',
      'Tarmoqqa kengaytirish: ikkinchi maydon, menejer, hisobot.',
    ],
  },
  pastki: {
    tavsif:
      'Stadion boshqaruv tizimi: bron, kassa, smena, xodimlar va ' +
      'hisobot bitta panelda.',
    aloqaSarlavha: 'Aloqa',
    telefon: '+998 93 954 21 11',
    telegram: '@streetsportadmin',
    manzil: 'Toshkent shahri, Uchtepa tumani, Nayman MFY',
    tashkilot: 'StreetSport MCHJ',
    havolalarSarlavha: 'Bo\u2019limlar',
    havolalar: [
      { yorliq: 'Mahsulot qamrovi', langar: '#imkoniyatlar' },
      { yorliq: 'Kim nima qila oladi', langar: '#rollar' },
      { yorliq: 'Narx', langar: '#narx' },
      { yorliq: "Demo so'rash", langar: '#demo' },
    ],
    kirish: 'Tizimga kirish',
    huquq: 'Barcha huquqlar himoyalangan.',
  },
  forma: {
    sarlavha: "Demo so'rash",
    izoh:
      "Raqamingizni qoldiring — 30 daqiqalik demo uchun bog'lanamiz. " +
      "Ro'yxatdan o'tish yoki karta kiritish shart emas.",
    ism: {
      yorliq: 'Ismingiz',
      ozgaYozuv: 'Alisher Karimov',
      xato: 'Ismingizni yozing (kamida 3 harf).',
    },
    telefon: {
      yorliq: 'Telefon raqami',
      ozgaYozuv: '+998 90 123 45 67',
      xato: "Telefon raqamini to'liq yozing. Namuna: +998 90 123 45 67",
    },
    stadionSoni: { yorliq: 'Nechta stadion (ixtiyoriy)', ozgaYozuv: '2' },
    shahar: { yorliq: 'Shahar (ixtiyoriy)', ozgaYozuv: 'Toshkent' },
    izohMaydoni: {
      yorliq: 'Izoh (ixtiyoriy)',
      ozgaYozuv: "Ikki maydonim bor, ko'rmoqchiman.",
    },
    yuborish: 'Yuborish',
    yuborilmoqda: 'Yuborilmoqda…',
    muvaffaqiyat: 'Murojaatingiz qabul qilindi.',
    muvaffaqiyatIzoh: "Ish kunlari ichida siz bilan bog'lanamiz.",
    xato: "Yuborib bo'lmadi. Internetni tekshirib, qaytadan urinib ko'ring.",
    kopUrinish: "Juda ko'p urinish bo'ldi. Bir daqiqadan keyin urinib ko'ring.",
    maxfiylik:
      'Raqamingiz faqat shu murojaat uchun ishlatiladi va uchinchi ' +
      'shaxsga berilmaydi.',
  },
  sorovnoma: {
    metaSarlavha: "So'rovnoma — StreetSport",
    metaTavsif: "Fikringiz bizga muhim: bir necha daqiqalik so'rovnoma.",
    yuklanmoqda: 'Yuklanmoqda…',
    yoqSarlavha: "Hozircha faol so'rovnoma yo'q",
    yoqIzoh:
      "Keyinroq qayta kiring — yangi so'rovnoma shu sahifada paydo bo'ladi.",
    boshSahifaga: 'Bosh sahifaga',
    yuklashXato:
      "So'rovnomani yuklab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
    qaytaUrinish: 'Qayta urinish',
    ism: {
      yorliq: 'Ismingiz',
      ozgaYozuv: 'Alisher Karimov',
      xato: 'Ismingizni kiriting (kamida 3 belgi).',
    },
    telefon: {
      yorliq: 'Telefon raqami',
      ozgaYozuv: '+998 90 123 45 67',
      xato: "Raqamni to'liq kiriting. Namuna: +998 90 123 45 67",
    },
    kontaktIzoh: 'Har bir raqamdan bitta javob qabul qilinadi.',
    majburiy: 'Bu savolga javob bering.',
    ixtiyoriy: 'ixtiyoriy',
    birNecha: 'Bir nechta variant tanlash mumkin',
    bahoPast: 'Yomon',
    bahoYuqori: "A'lo",
    yuborish: 'Yuborish',
    yuborilmoqda: 'Yuborilmoqda…',
    rahmatSarlavha: 'Rahmat!',
    rahmatIzoh: 'Javobingiz qabul qilindi.',
    xato: "Yuborib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
    kopUrinish: "Juda ko'p urinish. Bir daqiqadan keyin urinib ko'ring.",
  },
};
