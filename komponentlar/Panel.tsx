import Image from 'next/image';
import Link from 'next/link';
import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { SkrollFon } from '@/harakat/SkrollFon';
import { TilAlmashtirgich } from './TilAlmashtirgich';

const ADMINKA = 'https://ss-admin.noventer.uz';

export function Panel({ lang }: { lang: Lang }) {
  const t = kontent(lang).panel;

  return (
    <SkrollFon>
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href={`/${lang}`} className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="StreetSport"
            width={36}
            height={36}
            className="rounded-lg"
            priority
          />
          <span className="flex flex-col leading-tight">
            <span className="font-semibold">StreetSport</span>
            {/* Tavsif telefonda o'rin egallaydi va sarlavhani siqadi. */}
            <span className="hidden text-xs text-matn-songan sm:block">
              {t.tavsif}
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <TilAlmashtirgich lang={lang} />
          <a
            href={ADMINKA}
            className="hidden rounded-tugma border border-chegara px-3 py-1.5 text-sm text-matn-songan transition-colors hover:text-matn sm:block"
          >
            {t.kirish}
          </a>
          <a
            href="#demo"
            className="rounded-tugma bg-brend px-4 py-1.5 text-sm font-medium text-white transition-transform duration-200 hover:-translate-y-0.5 hover:opacity-90"
          >
            {t.demoTugma}
          </a>
        </div>
      </div>
    </SkrollFon>
  );
}
