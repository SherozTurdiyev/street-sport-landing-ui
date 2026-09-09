import type { Lang } from '@/lib/til';
import { kontent } from '@/content';
import { Ketma } from '@/harakat/Ketma';
import { Bolim } from '../Bolim';

export function Komissiya({ lang }: { lang: Lang }) {
  const t = kontent(lang).komissiya;

  return (
    <Bolim id="komissiya" sarlavha={t.sarlavha}>
      <Ketma>
        <p className="max-w-3xl text-matn-songan">{t.matn}</p>
        {/*
          Formula ALOHIDA ajratilgan: mijoz bizni marketplace bilan
          solishtirganda javob shu bir jumla bo'ladi. Ketma uni
          matndan keyin chiqaradi — urg'u shundan kuchayadi.
        */}
        <blockquote className="mt-6 max-w-3xl rounded-karta border-l-4 border-brend bg-fon-karta p-5 text-lg">
          {t.formula}
        </blockquote>
      </Ketma>
    </Bolim>
  );
}
