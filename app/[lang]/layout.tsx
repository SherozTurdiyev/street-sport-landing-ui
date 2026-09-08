import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TILLAR, tilMi, type Lang } from '@/lib/til';
import { kontent } from '@/content';
import { saytManzili, toliqManzil } from '@/lib/sayt';

export function generateStaticParams() {
  return TILLAR.map((lang) => ({ lang }));
}

// Ro'yxatdan tashqari segment 404 beradi — `/favicon.ico` yoki
// `/en` til bo'lib qolmasligi uchun.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!tilMi(lang)) return {};
  const t = kontent(lang).meta;

  return {
    metadataBase: new URL(saytManzili()),
    title: t.title,
    description: t.description,
    alternates: {
      canonical: toliqManzil(`/${lang}`),
      // `hreflang` usiz Google ikki tilni ikki xil sayt deb ko'radi
      // va bittasini "nusxa" deb tushirib yuborishi mumkin.
      languages: {
        uz: toliqManzil('/uz'),
        ru: toliqManzil('/ru'),
        'x-default': toliqManzil('/uz'),
      },
    },
    openGraph: {
      type: 'website',
      siteName: 'StreetSport',
      locale: lang === 'ru' ? 'ru_RU' : 'uz_UZ',
      title: t.title,
      description: t.description,
      url: toliqManzil(`/${lang}`),
      // Telegram va WhatsApp da havola shu surat bilan ko'rinadi —
      // sotuvda havola aynan shu ikkisi orqali tarqaladi.
      images: [{ url: '/ekranlar/04-kalendar.png', width: 2880, height: 1800 }],
    },
  };
}

export default async function TilLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!tilMi(lang)) notFound();
  return <TilKontekst lang={lang}>{children}</TilKontekst>;
}

function TilKontekst({ lang, children }: { lang: Lang; children: ReactNode }) {
  // `<html lang>` ildiz layoutda; bu yerda faqat bo'lim darajasida
  // belgilaymiz, chunki App Router ichki layoutdan <html> ni qayta
  // e'lon qilishga ruxsat bermaydi.
  return <div lang={lang}>{children}</div>;
}
