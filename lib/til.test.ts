import { describe, expect, it } from 'vitest';
import { boshqaTil, STANDART_TIL, tilMi, TILLAR } from './til';

describe('til', () => {
  it('ikkita tilni biladi, standarti o’zbekcha', () => {
    expect(TILLAR).toEqual(['uz', 'ru']);
    expect(STANDART_TIL).toBe('uz');
  });

  it('boshqa tilni qaytaradi', () => {
    expect(boshqaTil('uz')).toBe('ru');
    expect(boshqaTil('ru')).toBe('uz');
  });

  it('noma’lum segmentni til deb qabul qilmaydi', () => {
    // Marshrut `/[lang]/` — bu yerga istalgan satr kelishi mumkin.
    // Tekshirilmasa, `/favicon.ico` ham til bo'lib qolardi.
    expect(tilMi('uz')).toBe(true);
    expect(tilMi('en')).toBe(false);
    expect(tilMi('')).toBe(false);
  });
});
