import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TILLAR } from '@/lib/til';
import { kontent } from '@/content';
import { Pastki } from './Pastki';

vi.mock('next/image', () => ({
  default: (p: Record<string, unknown>) => (
    // eslint-disable-next-line
    <img src={String(p.src)} alt={String(p.alt)} />
  ),
}));

describe('Pastki', () => {
  it.each(TILLAR)('%s: telefon va telegram bosiladigan', (lang) => {
    const t = kontent(lang).pastki;
    render(<Pastki lang={lang} />);

    // Telefon `tel:` bo'lmasa, telefondan ochgan odam raqamni qo'lda
    // ko'chirishi kerak bo'lardi — sotuvda bu yo'qotish.
    expect(screen.getByRole('link', { name: t.telefon })).toHaveAttribute(
      'href',
      'tel:+998939542111',
    );
    expect(screen.getByRole('link', { name: t.telegram })).toHaveAttribute(
      'href',
      'https://t.me/streetsportadmin',
    );
  });

  it.each(TILLAR)('%s: MCHJ nomi va manzil ko’rinadi', (lang) => {
    const t = kontent(lang).pastki;
    render(<Pastki lang={lang} />);
    expect(screen.getByText(t.manzil)).toBeInTheDocument();
    // Tashkilot nomi ikki joyda: aloqa ro'yxatida va mualliflik
    // qatorida.
    expect(screen.getAllByText(new RegExp(t.tashkilot)).length).toBeGreaterThan(
      0,
    );
  });

  it.each(TILLAR)(
    '%s: bo’lim havolalari boshqa sahifadan ham bosh sahifaga olib boradi',
    (lang) => {
      const t = kontent(lang).pastki;
      render(<Pastki lang={lang} />);
      for (const h of t.havolalar) {
        expect(screen.getByRole('link', { name: h.yorliq })).toHaveAttribute(
          'href',
          `/${lang}${h.langar}`,
        );
      }
    },
  );
});
