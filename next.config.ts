import type { NextConfig } from 'next';

const config: NextConfig = {
  // Konteynerga faqat kerakli fayllar tushishi uchun (8-vazifa).
  output: 'standalone',
  // Ekran suratlari loyihaning o'zida — tashqi manba yo'q.
  images: { formats: ['image/avif', 'image/webp'] },
};

export default config;
