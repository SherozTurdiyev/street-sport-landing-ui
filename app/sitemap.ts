import type { MetadataRoute } from 'next';
import { TILLAR } from '@/lib/til';
import { toliqManzil } from '@/lib/sayt';

/*
 * Har bir yozuvda IKKALA til ham `alternates` da ko'rsatiladi —
 * Google'ning ko'p tilli sayt uchun talabi shu. Usiz u ikki
 * sahifani bir-birining nusxasi deb hisoblab, bittasini tushirib
 * yuborishi mumkin.
 */
const TILLAR_MANZILI = Object.fromEntries(
  TILLAR.map((lang) => [lang, toliqManzil(`/${lang}`)]),
);

export default function sitemap(): MetadataRoute.Sitemap {
  return TILLAR.map((lang) => ({
    url: toliqManzil(`/${lang}`),
    changeFrequency: 'monthly',
    priority: lang === 'uz' ? 1 : 0.8,
    alternates: { languages: TILLAR_MANZILI },
  }));
}
