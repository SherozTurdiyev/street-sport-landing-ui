import { notFound } from 'next/navigation';
import { tilMi } from '@/lib/til';
import { Panel } from '@/komponentlar/Panel';

export default async function Sahifa({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!tilMi(lang)) notFound();

  return (
    <>
      <Panel lang={lang} />
      <main>{/* Bloklar 3–7-vazifalarda qo'shiladi. */}</main>
    </>
  );
}
