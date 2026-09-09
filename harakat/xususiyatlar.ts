/*
 * `LazyMotion` shu modulni ALOHIDA bo'lak sifatida yuklaydi.
 *
 * Nega alohida fayl: agar `HarakatProvider` ichida to'g'ridan-to'g'ri
 * `import('motion/react')` yozilsa, o'sha bo'lakka kutubxonaning
 * HAMMASI tushardi. Bu fayl faqat bittasini qayta eksport qiladi va
 * bundler qolganini tashlab ketishi mumkin.
 */
export { domAnimation as default } from 'motion/react';
