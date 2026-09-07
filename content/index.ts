import type { Lang } from '@/lib/til';
import type { Kontent } from './types';
import { uz } from './uz';
import { ru } from './ru';

const HAMMASI: Record<Lang, Kontent> = { uz, ru };

export function kontent(lang: Lang): Kontent {
  return HAMMASI[lang];
}

export type { Kontent };
