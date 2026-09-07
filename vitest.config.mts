import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // `vite-tsconfig-paths` o'rniga qo'lda: bitta alias uchun
    // qo'shimcha paket ortiqcha.
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    // Server Component'lar vitest'da chizilmaydi. Biz sof mantiq va
    // mijoz komponentlarini sinaymiz; sahifa butunligini `next build`
    // tekshiradi.
    include: ['**/*.test.ts', '**/*.test.tsx'],
    exclude: ['node_modules', '.next'],
  },
});
