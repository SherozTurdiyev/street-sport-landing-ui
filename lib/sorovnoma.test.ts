import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiXatosi } from './api';
import {
  faolSorovnoma,
  javobYuborish,
  tanaYasash,
  tekshir,
  type OchiqSorovnoma,
} from './sorovnoma';

const S: OchiqSorovnoma = {
  id: 's-1',
  title: 'Mijozlar fikri',
  description: null,
  collectContact: true,
  questions: [
    {
      id: 'q-single',
      type: 'SINGLE_CHOICE',
      text: 'Nechta maydon?',
      required: true,
      options: [
        { id: 'o-1', text: '1' },
        { id: 'o-2', text: '2+' },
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
    { id: 'q-text', type: 'TEXT', text: 'Taklif', required: true, options: [] },
    { id: 'q-baho', type: 'RATING', text: 'Baho', required: true, options: [] },
  ],
};

const KONTAKT = { fullName: 'Alisher Karimov', phone: '93 954 21 11' };

const TOLIQ = {
  'q-single': { optionIds: ['o-2'] },
  'q-text': { text: '  Zo‘r  ' },
  'q-baho': { rating: 4 },
};

describe('tekshir', () => {
  it('to’liq javobda xato yo’q', () => {
    expect(tekshir(S, TOLIQ, KONTAKT)).toEqual({});
  });

  it('majburiy savollar va kontakt', () => {
    expect(
      tekshir(
        S,
        { 'q-text': { text: '   ' }, 'q-single': { optionIds: [] } },
        { fullName: 'Al', phone: '123' },
      ),
    ).toEqual({
      fullName: 'ism',
      phone: 'telefon',
      'q-single': 'majburiy',
      'q-text': 'majburiy',
      'q-baho': 'majburiy',
    });
  });

  it('kontakt so’ralmasa ism va telefon tekshirilmaydi', () => {
    expect(
      tekshir({ ...S, collectContact: false }, TOLIQ, {
        fullName: '',
        phone: '',
      }),
    ).toEqual({});
  });
});

describe('tanaYasash', () => {
  it('bo’sh javoblar tushib qoladi, matn trim, tartib savollar bo’yicha', () => {
    expect(
      tanaYasash(S, { ...TOLIQ, 'q-multi': { optionIds: [] } }, KONTAKT, ''),
    ).toEqual({
      fullName: 'Alisher Karimov',
      phone: '93 954 21 11',
      website: '',
      answers: [
        { questionId: 'q-single', optionIds: ['o-2'] },
        { questionId: 'q-text', text: 'Zo‘r' },
        { questionId: 'q-baho', rating: 4 },
      ],
    });
  });

  it('kontakt so’ralmasa ism va telefon yuborilmaydi', () => {
    const tana = tanaYasash(
      { ...S, collectContact: false },
      TOLIQ,
      KONTAKT,
      '',
    );
    expect(tana).not.toHaveProperty('fullName');
    expect(tana).not.toHaveProperty('phone');
  });
});

describe('fetch', () => {
  beforeEach(() => vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.test'));
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('faolSorovnoma — null ham to’g’ri javob', async () => {
    const f = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ survey: null }),
    });
    vi.stubGlobal('fetch', f);
    await expect(faolSorovnoma()).resolves.toBeNull();
    expect(f.mock.calls[0]![0]).toBe(
      'https://api.test/api/v1/public/surveys/active',
    );
  });

  it('javobYuborish — 400 da backend xabari bilan ApiXatosi', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Javoblar to‘liq emas.' }),
      }),
    );
    const xato = await javobYuborish('s-1', {
      website: '',
      answers: [],
    }).catch((e: unknown) => e);
    expect(xato).toBeInstanceOf(ApiXatosi);
    expect((xato as ApiXatosi).status).toBe(400);
    expect((xato as ApiXatosi).xabar).toBe('Javoblar to‘liq emas.');
  });
});
