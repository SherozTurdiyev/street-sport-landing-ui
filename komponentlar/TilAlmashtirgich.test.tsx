import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TilAlmashtirgich } from './TilAlmashtirgich';

vi.mock('next/navigation', () => ({
  usePathname: () => '/uz',
}));

describe('TilAlmashtirgich', () => {
  it('boshqa tilga havola beradi', () => {
    render(<TilAlmashtirgich lang="uz" />);
    const havola = screen.getByRole('link', { name: /Русский/i });
    expect(havola).toHaveAttribute('href', '/ru');
    // `hreflang` qidiruv tizimi uchun ham, ekran o'quvchi uchun ham:
    // usiz o'quvchi ruscha matnni o'zbekcha talaffuzda o'qirdi.
    expect(havola).toHaveAttribute('hreflang', 'ru');
  });

  it('yo’lning qolgan qismini saqlaydi', () => {
    // Keyingi bosqichda ochiq bron sayti shu loyihada davom etadi va
    // yo'llar chuqurlashadi. Faqat birinchi segment almashishi kerak.
    render(<TilAlmashtirgich lang="uz" yol="/uz/stadionlar/5" />);
    expect(screen.getByRole('link', { name: /Русский/i })).toHaveAttribute(
      'href',
      '/ru/stadionlar/5',
    );
  });
});
