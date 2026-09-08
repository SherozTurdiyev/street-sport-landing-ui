import { notFound } from 'next/navigation';
import { tilMi } from '@/lib/til';
import { Panel } from '@/komponentlar/Panel';
import { Sarlavha } from '@/komponentlar/bloklar/Sarlavha';
import { Muammo } from '@/komponentlar/bloklar/Muammo';
import { Imkoniyatlar } from '@/komponentlar/bloklar/Imkoniyatlar';
import { Komissiya } from '@/komponentlar/bloklar/Komissiya';
import { Rollar } from '@/komponentlar/bloklar/Rollar';
import { Narx } from '@/komponentlar/bloklar/Narx';
import { Ishonch } from '@/komponentlar/bloklar/Ishonch';
import { Qadamlar } from '@/komponentlar/bloklar/Qadamlar';
import { DemoFormasi } from '@/komponentlar/bloklar/DemoFormasi';
import { Pastki } from '@/komponentlar/bloklar/Pastki';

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
        <Imkoniyatlar lang={lang} />
        <Komissiya lang={lang} />
        <Rollar lang={lang} />
        <Narx lang={lang} />
        <Ishonch lang={lang} />
        <Qadamlar lang={lang} />
        <DemoFormasi lang={lang} />
      </main>
      <Pastki lang={lang} />
    </>
  );
}
