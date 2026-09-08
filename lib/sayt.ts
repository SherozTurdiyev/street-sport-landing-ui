/**
 * Sayt manzili — sitemap, hreflang va OG teglari uchun. Nisbiy yo'l
 * bu joylarda ishlamaydi: qidiruv tizimi va Telegram to'liq manzil
 * kutadi.
 */
export function saytManzili(): string {
  const xom = process.env.NEXT_PUBLIC_SAYT_URL;
  const asos = xom === undefined || xom === '' ? 'http://localhost:3000' : xom;
  // `.env` da manzil ba'zan `/` bilan tugaydi; ikki chiziqli URL
  // qidiruv tizimi uchun boshqa sahifa.
  return asos.replace(/\/+$/, '');
}

export function toliqManzil(yol: string): string {
  return `${saytManzili()}${yol.startsWith('/') ? yol : `/${yol}`}`;
}
