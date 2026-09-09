import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { JarimaYoyi } from './JarimaYoyi';
import { MarkaziyChiziq } from './MarkaziyChiziq';
import { MarkaziyDoira } from './MarkaziyDoira';
import { Bolim } from '@/komponentlar/Bolim';

describe('sport belgilari', () => {
  /*
   * Belgilar sof bezak. Ekran o'quvchisi ularni o'qisa, foydalanuvchi
   * "guruh 47 rasm" degan ma'nosiz xabarni eshitadi.
   */
  it.each([
    ['MarkaziyChiziq', <MarkaziyChiziq key="a" />],
    ['JarimaYoyi', <JarimaYoyi key="b" />],
    ['MarkaziyDoira', <MarkaziyDoira key="c" />],
  ])('%s ekran o’quvchisidan yashiringan', (_nom, element) => {
    const { container } = render(element);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('Bolim har bir bo’limga ajratgich qo’yadi', () => {
    const { container } = render(
      <Bolim sarlavha="Narx">
        <p>matn</p>
      </Bolim>,
    );
    expect(container.querySelector('[data-markaziy-chiziq]')).not.toBeNull();
  });

  it('ajratgich Bolim ning sarlavhasini buzmaydi', () => {
    // Belgi `aria-hidden` bo'lgani uchun sarlavha roli o'zgarmasligi
    // kerak — mavjud bloklar testlari shunga tayanadi.
    render(
      <Bolim sarlavha="Narx" izoh="Izoh matni">
        <p>matn</p>
      </Bolim>,
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Narx' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Izoh matni')).toBeInTheDocument();
  });
});
