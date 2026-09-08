import type { MetadataRoute } from 'next';
import { toliqManzil } from '@/lib/sayt';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: toliqManzil('/sitemap.xml'),
  };
}
