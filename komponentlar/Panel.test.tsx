import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TILLAR } from '@/lib/til';
import { kontent } from '@/content';
import { Panel } from './Panel';

vi.mock('next/image', () => ({
  default: (p: Record<string, unknown>) => (
    // eslint-disable-next-line
    <img src={String(p.src)} alt={String(p.alt)} />
  ),
}));
vi.mock('next/navigation', () => ({ usePathname: () => '/uz/sorovnoma' }));

describe('Panel', () => {
  it.each(TILLAR)('%s: doimiy “So’rovnoma” bandi', (lang) => {
    render(<Panel lang={lang} />);
    expect(
      screen.getByRole('link', { name: kontent(lang).panel.sorovnoma }),
    ).toHaveAttribute('href', `/${lang}/sorovnoma`);
  });

  it.each(TILLAR)(
    '%s: demo tugmasi boshqa sahifadan ham bosh sahifadagi formaga olib boradi',
    (lang) => {
      render(<Panel lang={lang} />);
      expect(
        screen.getByRole('link', { name: kontent(lang).panel.demoTugma }),
      ).toHaveAttribute('href', `/${lang}#demo`);
    },
  );
});
