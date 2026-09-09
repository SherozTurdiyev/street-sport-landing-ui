import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Ketma } from './Ketma';

describe('Ketma', () => {
  it('har bir bolani chizadi', () => {
    render(
      <Ketma>
        <p>Birinchi</p>
        <p>Ikkinchi</p>
        <p>Uchinchi</p>
      </Ketma>,
    );
    expect(screen.getByText('Birinchi')).toBeInTheDocument();
    expect(screen.getByText('Ikkinchi')).toBeInTheDocument();
    expect(screen.getByText('Uchinchi')).toBeInTheDocument();
  });

  it('har bir bolani chiquvchi qobig’iga o’raydi', () => {
    const { container } = render(
      <Ketma>
        <p>Birinchi</p>
        <p>Ikkinchi</p>
      </Ketma>,
    );
    expect(container.querySelectorAll('[data-chiquvchi]')).toHaveLength(2);
  });

  it('sinflarni tashqi konteynerga uzatadi', () => {
    const { container } = render(
      <Ketma className="grid gap-4">
        <p>Birinchi</p>
      </Ketma>,
    );
    // Grid sinfi TASHQI konteynerda qolishi shart: Chiquvchi lar uning
    // bevosita bolalari bo'ladi va grid shundagina to'g'ri ishlaydi.
    expect(container.firstElementChild).toHaveClass('grid', 'gap-4');
  });

  /*
   * `Ketma` `div` chizadi. Semantik ro'yxat kerak bo'lganda (8-vazifa:
   * qadamlar) `ol` ishlatib bo'lmaydi, chunki `li` `div` ichida
   * turolmaydi. Shuning uchun rol ARIA orqali beriladi.
   */
  it('so’ralganda ro’yxat rolini oladi', () => {
    render(
      <Ketma rol="list">
        <p>Birinchi</p>
        <p>Ikkinchi</p>
      </Ketma>,
    );
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('ro’yxat elementi qobiqning O’ZI bo’ladi', () => {
    const { container } = render(
      <Ketma rol="list">
        <p>Birinchi</p>
      </Ketma>,
    );
    // ARIA da `list` ning bevosita bolasi `listitem` bo'lishi shart.
    // Agar rol ichkaridagi elementga berilsa, oradagi rolsiz qobiq
    // bog'lanishni uzib qo'yishi mumkin.
    const royxat = screen.getByRole('list');
    const element = screen.getByRole('listitem');
    expect(element.parentElement).toBe(royxat);
    expect(element).toHaveAttribute('data-chiquvchi');
    expect(container.querySelectorAll('[data-chiquvchi]')).toHaveLength(1);
  });

  it('rol so’ralmasa ro’yxat bo’lib ko’rinmaydi', () => {
    render(
      <Ketma>
        <p>Birinchi</p>
      </Ketma>,
    );
    // Kartochkalar ro'yxati EMAS — ularni ro'yxat deb e'lon qilsak,
    // ekran o'quvchisi "3 elementli ro'yxat" deb ortiqcha ma'lumot
    // berardi.
    expect(screen.queryByRole('list')).toBeNull();
  });
});
