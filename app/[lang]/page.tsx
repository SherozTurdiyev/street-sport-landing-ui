import { notFound } from 'next/navigation';
import { tilMi } from '@/lib/til';
import { Panel } from '@/komponentlar/Panel';
import { Sarlavha } from '@/komponentlar/bloklar/Sarlavha';
import { Muammo } from '@/komponentlar/bloklar/Muammo';
import { Komissiya } from '@/komponentlar/bloklar/Komissiya';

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
      <main>
        <Sarlavha lang={lang} />
        <Muammo lang={lang} />
        <Komissiya lang={lang} />
      </main>
    </>
  );
}
