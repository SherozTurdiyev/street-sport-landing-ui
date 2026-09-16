import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { kontent } from '@/content';
import type { OchiqSorovnoma } from '@/lib/sorovnoma';
import { SorovnomaFormasi } from './SorovnomaFormasi';

const t = kontent('uz').sorovnoma;

const S: OchiqSorovnoma = {
  id: 's-1',
  title: 'Mijozlar fikri',
  description: 'Ikki daqiqa',
  collectContact: false,
  questions: [
    {
      id: 'q-single',
      type: 'SINGLE_CHOICE',
      text: 'Nechta maydon?',
      required: true,
      options: [
        { id: 'o-1', text: 'Bitta' },
        { id: 'o-2', text: 'Ikki va ko‘p' },
      ],
    },
    {
      id: 'q-multi',
      type: 'MULTI_CHOICE',
      text: 'Sport turlari',
      required: false,
      options: [
        { id: 'm-1', text: 'Futbol' },
        { id: 'm-2', text: 'Tennis' },
      ],
    },
    {
      id: 'q-text',
      type: 'TEXT',
      text: 'Taklif',
      required: false,
      options: [],
    },
    { id: 'q-baho', type: 'RATING', text: 'Baho', required: true, options: [] },
  ],
};

type Javob = { ok: boolean; status: number; json: () => Promise<unknown> };
const javob = (status: number, tana: unknown): Javob => ({
  ok: status < 400,
  status,
  json: async () => tana,
});

/** Birinchi chaqiruv — GET active, keyingilari — POST. */
function fetchKetma(...javoblar: Javob[]) {
  const f = vi.fn();
  for (const j of javoblar) f.mockResolvedValueOnce(j);
  vi.stubGlobal('fetch', f);
  return f;
}

describe('SorovnomaFormasi', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.test');
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('faol so’rovnoma yo’q', async () => {
    fetchKetma(javob(200, { survey: null }));
    render(<SorovnomaFormasi lang="uz" />);

    expect(await screen.findByText(t.yoqSarlavha)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: t.boshSahifaga })).toHaveAttribute(
      'href',
      '/uz',
    );
  });

  it('yuklash xatosi — qayta urinish ishlaydi', async () => {
    fetchKetma(javob(500, {}), javob(200, { survey: S }));
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(
      await screen.findByRole('button', { name: t.qaytaUrinish }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Mijozlar fikri' }),
    ).toBeInTheDocument();
  });

  it('to’rtala tur: to’ldiradi va tanani yuboradi', async () => {
    const f = fetchKetma(javob(200, { survey: S }), javob(201, { ok: true }));
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(await screen.findByLabelText('Ikki va ko‘p'));
    await user.click(screen.getByLabelText('Futbol'));
    await user.click(screen.getByLabelText('Tennis'));
    await user.type(screen.getByLabelText(/Taklif/), 'Narxi qulay');
    await user.click(
      within(screen.getByRole('group', { name: /Baho/ })).getByRole('button', {
        name: '4',
      }),
    );
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    expect(await screen.findByText(t.rahmatSarlavha)).toBeInTheDocument();
    const [url, sozlama] = f.mock.calls[1]!;
    expect(url).toBe('https://api.test/api/v1/public/surveys/s-1/responses');
    expect(JSON.parse(String((sozlama as RequestInit).body))).toEqual({
      website: '',
      answers: [
        { questionId: 'q-single', optionIds: ['o-2'] },
        { questionId: 'q-multi', optionIds: ['m-1', 'm-2'] },
        { questionId: 'q-text', text: 'Narxi qulay' },
        { questionId: 'q-baho', rating: 4 },
      ],
    });
    // Anonim so'rovnomada kontakt maydonlari umuman chizilmaydi.
    expect(screen.queryByLabelText(t.ism.yorliq)).toBeNull();
  });

  it('majburiy savol javobsiz — yubormaydi, xato ko’rsatadi', async () => {
    const f = fetchKetma(javob(200, { survey: S }));
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(await screen.findByRole('button', { name: t.yuborish }));

    expect(screen.getAllByText(t.majburiy)).toHaveLength(2);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('kontaktli so’rovnoma: ism va telefon so’raladi', async () => {
    fetchKetma(javob(200, { survey: { ...S, collectContact: true } }));
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(await screen.findByLabelText('Bitta'));
    await user.click(
      within(screen.getByRole('group', { name: /Baho/ })).getByRole('button', {
        name: '5',
      }),
    );
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    expect(screen.getByText(t.ism.xato)).toBeInTheDocument();
    expect(screen.getByText(t.telefon.xato)).toBeInTheDocument();
  });

  it('400 — backend xabari, javoblar saqlanib qoladi', async () => {
    fetchKetma(
      javob(200, { survey: S }),
      javob(400, { message: 'Javoblar to‘liq yoki to‘g‘ri emas.' }),
    );
    const user = userEvent.setup();
    render(<SorovnomaFormasi lang="uz" />);

    await user.click(await screen.findByLabelText('Bitta'));
    await user.click(
      within(screen.getByRole('group', { name: /Baho/ })).getByRole('button', {
        name: '3',
      }),
    );
    await user.click(screen.getByRole('button', { name: t.yuborish }));

    expect(
      await screen.findByText('Javoblar to‘liq yoki to‘g‘ri emas.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Bitta')).toBeChecked();
  });

  it('yuborilgan so’rovnoma qayta ochilganda — rahmat', async () => {
    window.localStorage.setItem('sorovnoma:s-1', '1');
    fetchKetma(javob(200, { survey: S }));
    render(<SorovnomaFormasi lang="uz" />);

    expect(await screen.findByText(t.rahmatSarlavha)).toBeInTheDocument();
  });

  it('localStorage tashlasa ham forma ishlaydi', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloklangan');
    });
    fetchKetma(javob(200, { survey: S }));
    render(<SorovnomaFormasi lang="uz" />);

    expect(
      await screen.findByRole('heading', { name: 'Mijozlar fikri' }),
    ).toBeInTheDocument();
  });

  it('yuklanmoqda holati e’lon qilinadi', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
    render(<SorovnomaFormasi lang="uz" />);
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(t.yuklanmoqda),
    );
  });
});
