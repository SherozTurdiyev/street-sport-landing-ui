import { afterEach, describe, expect, it, vi } from 'vitest';

describe('toliqManzil', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('sozlangan manzilni ishlatadi', async () => {
    vi.stubEnv('NEXT_PUBLIC_SAYT_URL', 'https://streetsport.uz');
    const { toliqManzil } = await import('./sayt');
    expect(toliqManzil('/uz')).toBe('https://streetsport.uz/uz');
  });

  it('oxiridagi qiya chiziqni ikkilantirmaydi', async () => {
    // `.env` da manzil ba'zan `/` bilan tugaydi. Ikki chiziqli URL
    // qidiruv tizimida boshqa sahifa deb hisoblanadi.
    vi.stubEnv('NEXT_PUBLIC_SAYT_URL', 'https://streetsport.uz/');
    const { toliqManzil } = await import('./sayt');
    expect(toliqManzil('/ru')).toBe('https://streetsport.uz/ru');
  });

  it('sozlanmagan bo’lsa localhost', async () => {
    vi.stubEnv('NEXT_PUBLIC_SAYT_URL', '');
    const { toliqManzil } = await import('./sayt');
    expect(toliqManzil('/uz')).toBe('http://localhost:3000/uz');
  });
});
