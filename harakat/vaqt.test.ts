import { describe, expect, it } from 'vitest';
import { EGRI, MASOFA, ORALIQ, VAQT } from './vaqt';

describe('harakat qiymatlari', () => {
  it('davomiyliklar soniyada va sezilarli chegarada', () => {
    // 1 soniyadan uzun chiqish animatsiyasi sahifani sekin ko'rsatadi.
    for (const v of Object.values(VAQT)) {
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('egri chiziq to’rtta nuqtadan iborat', () => {
    expect(EGRI).toHaveLength(4);
  });

  it('masofa va oraliq mo’tadil', () => {
    // 40px dan katta siljish "sakrash" bo'lib ko'rinadi.
    expect(MASOFA).toBeGreaterThan(0);
    expect(MASOFA).toBeLessThanOrEqual(40);
    // 0.12s dan katta oraliqda oxirgi kartochka juda kech chiqadi.
    expect(ORALIQ).toBeGreaterThan(0);
    expect(ORALIQ).toBeLessThanOrEqual(0.12);
  });
});
