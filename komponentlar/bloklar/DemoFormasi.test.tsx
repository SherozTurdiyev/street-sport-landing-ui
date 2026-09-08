import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { kontent } from '@/content';
import { DemoFormasi } from './DemoFormasi';

const t = kontent('uz').forma;

function fetchMock(javob: { ok: boolean; status?: number }) {
  return vi.fn().mockResolvedValue({
    ok: javob.ok,
    status: javob.status ?? (javob.ok ? 201 : 500),
    json: async () => ({ ok: javob.ok }),
  });
}

async function toldir(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(t.ism.yorliq), 'Alisher Karimov');
  await user.type(screen.getByLabelText(t.telefon.yorliq), '93 954 21 11');
}

describe('DemoFormasi', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.test');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('to’ldirilgan formani yuboradi va rahmat ko’rsatadi', async () => {
    const f = fetchMock({ ok: true });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await toldir(user);
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    await waitFor(() => {
      expect(screen.getByText(t.muvaffaqiyat)).toBeInTheDocument();
    });

    expect(f).toHaveBeenCalledTimes(1);
    const [url, sozlama] = f.mock.calls[0]!;
    expect(url).toBe('https://api.test/api/v1/public/demo-requests');
    const yuborilgan = JSON.parse(String((sozlama as RequestInit).body));
    expect(yuborilgan.fullName).toBe('Alisher Karimov');
    expect(yuborilgan.phone).toBe('93 954 21 11');
  });

  it('bo’sh maydonda so’rov yubormaydi', async () => {
    const f = fetchMock({ ok: true });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    expect(f).not.toHaveBeenCalled();
    expect(screen.getByText(t.ism.xato)).toBeInTheDocument();
  });

  it('qisqa telefon raqamini rad etadi', async () => {
    const f = fetchMock({ ok: true });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await user.type(screen.getByLabelText(t.ism.yorliq), 'Alisher Karimov');
    await user.type(screen.getByLabelText(t.telefon.yorliq), '123');
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    // Backend ham tekshiradi, lekin foydalanuvchi javobni darrov
    // ko'rishi kerak — tarmoqqa chiqmasdan.
    expect(f).not.toHaveBeenCalled();
    expect(screen.getByText(t.telefon.xato)).toBeInTheDocument();
  });

  it('honeypot maydoni odamdan yashirin, lekin formada bor', () => {
    render(<DemoFormasi lang="uz" />);
    const asal = document.querySelector<HTMLInputElement>(
      'input[name="website"]',
    );

    expect(asal).not.toBeNull();
    // `display:none` ATAYLAB ishlatilmaydi — bot buni ko'radi va
    // maydonni tashlab ketadi. Ekrandan tashqariga chiqariladi.
    expect(asal).toHaveAttribute('tabindex', '-1');
    expect(asal).toHaveAttribute('aria-hidden', 'true');
    expect(asal).toHaveAttribute('autocomplete', 'off');
  });

  it('yuborish paytida tugma ikkinchi marta bosilmaydi', async () => {
    let ruxsat: (() => void) | undefined;
    const f = vi.fn().mockReturnValue(
      new Promise((resolve) => {
        ruxsat = () =>
          resolve({ ok: true, status: 201, json: async () => ({ ok: true }) });
      }),
    );
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await toldir(user);
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    // Sekin internetda odam tugmani qayta bosadi. Backend takrorni
    // 24 soat ichida to'sadi, lekin ikkinchi so'rov umuman
    // ketmasligi kerak.
    expect(screen.getByRole('button')).toBeDisabled();
    ruxsat!();
    await waitFor(() => {
      expect(screen.getByText(t.muvaffaqiyat)).toBeInTheDocument();
    });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('server xatosida xabar beradi va qayta urinish qoldiradi', async () => {
    const f = fetchMock({ ok: false, status: 500 });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await toldir(user);
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    await waitFor(() => {
      expect(screen.getByText(t.xato)).toBeInTheDocument();
    });
    // Ma'lumot yo'qolmasligi kerak — odam qaytadan yozmasin.
    expect(screen.getByLabelText(t.ism.yorliq)).toHaveValue('Alisher Karimov');
    expect(screen.getByRole('button', { name: t.yuborish })).toBeEnabled();
  });

  it('429 uchun alohida xabar', async () => {
    const f = fetchMock({ ok: false, status: 429 });
    vi.stubGlobal('fetch', f);
    const user = userEvent.setup();

    render(<DemoFormasi lang="uz" />);
    await toldir(user);
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    // "Xatolik yuz berdi" deb aytsak, odam qayta-qayta bosardi va
    // cheklov yanada uzayardi.
    await waitFor(() => {
      expect(screen.getByText(t.kopUrinish)).toBeInTheDocument();
    });
  });
});
