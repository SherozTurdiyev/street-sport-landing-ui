import { describe, expect, it } from 'vitest';

// jsdom bu uchtasini bermaydi. `motion` esa ularsiz ishlamaydi:
// `matchMedia` — useReducedMotion, `IntersectionObserver` — whileInView.
describe('test muhiti', () => {
  it('motion kutadigan brauzer API lari mavjud', () => {
    expect(typeof globalThis.IntersectionObserver).toBe('function');
    expect(typeof globalThis.matchMedia).toBe('function');
    expect(typeof globalThis.ResizeObserver).toBe('function');
  });

  it("matchMedia harakatni kamaytirish so'rovini qaytaradi", () => {
    const m = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
    expect(m.matches).toBe(false);
    expect(typeof m.addEventListener).toBe('function');
  });
});
