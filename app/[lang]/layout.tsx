import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TILLAR, tilMi, type Lang } from '@/lib/til';
import { kontent } from '@/content';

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
  return { title: t.title, description: t.description };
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
