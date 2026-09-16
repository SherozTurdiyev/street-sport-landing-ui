import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { tilMi } from '@/lib/til';
import { kontent } from '@/content';
import { toliqManzil } from '@/lib/sayt';
import { Panel } from '@/komponentlar/Panel';
import { Pastki } from '@/komponentlar/bloklar/Pastki';
import { SorovnomaFormasi } from '@/komponentlar/sorovnoma/SorovnomaFormasi';

/*
 * Til segmenti ota layoutdan: `generateStaticParams` va
 * `dynamicParams = false` o'sha yerda, shuning uchun bu sahifa ham
 * faqat `/uz/sorovnoma` va `/ru/sorovnoma` sifatida statik quriladi.
 * So'rovnomaning o'zi brauzerda yuklanadi — faollashtirish qayta
 * build talab qilmaydi.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!tilMi(lang)) return {};
  const t = kontent(lang).sorovnoma;

  return {
    title: t.metaSarlavha,
    description: t.metaTavsif,
    // Mazmuni o'zgaruvchan va vaqtinchalik — qidiruvga kerak emas.
    // Metadata sayoz birlashadi: bu `robots` va `alternates` layoutdagini
    // to'liq almashtiradi, `openGraph` esa meros qoladi.
    robots: { index: false, follow: true },
    // Havola Telegram orqali tarqatiladi. `openGraph` berilmasa, meros
    // `og:url` va `og:title` bosh sahifaniki bo'lib qolardi (o'lchandi).
    // Sayoz birlashgani uchun rasm ham shu yerda qayta ko'rsatiladi.
    openGraph: {
      type: 'website',
      siteName: 'StreetSport',
      locale: lang === 'ru' ? 'ru_RU' : 'uz_UZ',
      title: t.metaSarlavha,
      description: t.metaTavsif,
      url: toliqManzil(`/${lang}/sorovnoma`),
      images: [{ url: '/ekranlar/04-kalendar.png', width: 2880, height: 1800 }],
    },
    alternates: {
      canonical: toliqManzil(`/${lang}/sorovnoma`),
      languages: {
        uz: toliqManzil('/uz/sorovnoma'),
        ru: toliqManzil('/ru/sorovnoma'),
      },
    },
  };
}

export default async function SorovnomaSahifasi({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!tilMi(lang)) notFound();

  return (
    <>
      <Panel lang={lang} />
      <main className="min-h-[70vh]">
        <SorovnomaFormasi lang={lang} />
      </main>
      <Pastki lang={lang} />
    </>
  );
}
