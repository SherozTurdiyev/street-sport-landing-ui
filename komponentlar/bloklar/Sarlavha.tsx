import Image from 'next/image';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Chiquvchi } from '@/harakat/Chiquvchi';
import { Ketma } from '@/harakat/Ketma';
import { JarimaYoyi } from '@/sport/JarimaYoyi';
import { Kartochka } from '../Kartochka';

export function Sarlavha({ lang }: { lang: Lang }) {
  const t = kontent(lang).sarlavha;

  return (
    <section className="relative overflow-hidden px-4 pt-12 pb-14 sm:pt-20 sm:pb-20">
      {/*
        Fon qatlami. `-z-10` bilan matn ostida qoladi, `aria-hidden`
        bilan ekran o'quvchisidan yashirinadi — u sof bezak.
        `absolute` ayni paytda `fill` uchun talab qilinadigan
        joylashtirilgan ota element vazifasini ham bajaradi.
      */}
      {/*
        Balandlik CHEKLANGAN va bu muhim: bo'lim ekran suratini ham
        o'z ichiga oladi, ya'ni ~1500px. Fon butun bo'limni qoplasa,
        `object-cover` suratni shunchalik cho'zadiki, ekranda faqat
        qorong'i osmon qoladi va maydon umuman ko'rinmaydi
        (o'lchandi). Shuning uchun fon faqat matn turgan yuqori
        qismda.
      */}
      {/*
        `overflow-hidden` SHART: `sekin-yaqinlash` suratni 1.06 ga
        kattalashtiradi va u qobiqdan ~17px chiqib ketadi. U yerda
        gradient yo'q, shuning uchun pastda yorug' o't tasmasi
        ko'rinardi (o'lchandi — ekran surati o'rtani bekitgani uchun
        faqat chekkalarda sezilardi).
      */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-[560px] overflow-hidden"
      >
        <Image
          src="/maydon.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          // `grayscale` + binafsha qatlam = duotone. Surat brend
          // rangiga bo'yaladi va yashil o't palitrani buzmaydi.
          //
          // `object-[center_72%]` — projektorlar va yoritilgan o't
          // suratning pastki qismida. Markazdan kessak osmon chiqadi.
          className="sekin-yaqinlash object-cover object-[center_72%] grayscale brightness-110 contrast-125"
        />
        {/*
          Ikki qatlam: birinchisi suratni brendga bo'yaydi,
          ikkinchisi pastga qarab qorayadi va matnni o'qiladigan
          qiladi. Bittasi yetmaydi — faqat bo'yasak matn yorug'
          joyda yo'qoladi.
        */}
        <div className="absolute inset-0 bg-brend/35 mix-blend-multiply" />
        {/*
          `to-92%` ATAYLAB: gradient fon rangiga ELEMENT CHEKKASIGA
          YETMASDAN oldin to'liq o'tadi. Aks holda pastda keskin
          uzilish chizig'i ko'rinardi (o'lchandi).
        */}
        <div className="absolute inset-0 bg-gradient-to-b from-fon/30 via-fon/70 via-55% to-fon to-92%" />
        <JarimaYoyi className="absolute -top-10 right-0 h-[420px] w-auto text-white/10" />
      </div>

      <div className="mx-auto max-w-6xl">
        <Ketma>
          <p className="text-sm font-medium text-brend-yorug">{t.yorliq}</p>
          <h1 className="mt-3 max-w-3xl text-3xl leading-tight font-bold sm:text-5xl">
            {t.sarlavha}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-matn-songan">{t.tavsif}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#demo"
              className="rounded-tugma bg-brend px-6 py-3 font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-90"
            >
              {t.tugma}
            </a>
            <span className="rounded-tugma border border-chegara px-4 py-2 text-sm text-matn-songan">
              {t.belgi}
            </span>
          </div>
        </Ketma>

        {/*
          `priority` — bu surat birinchi ekranda va sahifa
          tezligining asosiy o'lchovi (LCP) aynan shu bo'ladi.
        */}
        <Chiquvchi className="mt-12 overflow-hidden rounded-karta border border-chegara">
          <Image
            src="/ekranlar/04-kalendar.png"
            alt={t.suratAlt}
            width={2880}
            height={1800}
            priority
            sizes="(max-width: 1152px) 100vw, 1152px"
            className="w-full"
          />
        </Chiquvchi>

        <Ketma className="mt-10 grid gap-4 sm:grid-cols-3">
          {t.kartochkalar.map((k) => (
            <Kartochka key={k.yorliq}>
              <p className="text-sm text-matn-songan">{k.yorliq}</p>
              <p className="mt-1 font-semibold">{k.qiymat}</p>
              <p className="mt-2 text-sm text-matn-songan">{k.izoh}</p>
            </Kartochka>
          ))}
        </Ketma>
      </div>
    </section>
  );
}
